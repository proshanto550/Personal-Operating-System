import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { ZodError, type ZodTypeAny } from 'zod';
import { ApiError, isApiError } from '@/lib/errors';

type FieldErrors<TValues> = Partial<Record<keyof TValues, string>>;

/**
 * useAuthForm — minimal RHF-style helper for auth forms.
 *
 * - Accepts a zod schema and an async submit handler.
 * - Tracks values, per-field error messages, and a global form-level error.
 * - Validates on submit; individual fields validate on `blur` after first touch.
 *
 * No external deps; intentional.
 */
export function useAuthForm<TValues extends Record<string, unknown>>({
  schema,
  initialValues,
  onSubmit,
}: {
  schema: ZodTypeAny;
  initialValues: TValues;
  onSubmit: (values: TValues) => Promise<void> | void;
}) {
  const [values, setValues] = useState<TValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<TValues>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setValue = useCallback(
    <K extends keyof TValues>(name: K, value: TValues[K]) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    },
    [errors],
  );

  const onChange = useCallback(
    (name: keyof TValues) =>
      (e: ChangeEvent<HTMLInputElement>) => {
        const target = e.target;
        const value =
          target.type === 'checkbox' ? (target.checked as unknown as TValues[keyof TValues]) : (target.value as unknown as TValues[keyof TValues]);
        setValue(name, value);
      },
    [setValue],
  );

  const onBlur = useCallback(
    (name: keyof TValues) => () => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      const result = schema.safeParse(values);
      if (result.success) {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
        return;
      }
      const fieldError = collectFieldErrors(result.error).find((fe) => fe.path === name);
      if (fieldError) {
        setErrors((prev) => ({ ...prev, [name]: fieldError.message }));
      }
    },
    [schema, values],
  );

  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setFormError(null);

      const result = schema.safeParse(values);
      if (!result.success) {
        const fieldMap: FieldErrors<TValues> = {};
        for (const fe of collectFieldErrors(result.error)) {
          fieldMap[fe.path as keyof TValues] = fe.message;
        }
        setErrors(fieldMap);
        return;
      }
      setErrors({});

      try {
        setIsSubmitting(true);
        await onSubmit(values);
      } catch (err) {
        if (isApiError(err)) {
          const apiErr = err as ApiError;
          const apiFields = apiErr.problem.errors;
          if (apiFields && Object.keys(apiFields).length > 0) {
            const fieldMap: FieldErrors<TValues> = {};
            for (const [k, v] of Object.entries(apiFields)) {
              const first = v[0];
              if (typeof first === 'string') {
                fieldMap[k as keyof TValues] = first;
              }
            }
            if (Object.keys(fieldMap).length > 0) {
              setErrors(fieldMap);
            }
          }
          setFormError(
            apiErr.problem.title ||
              apiErr.problem.detail ||
              apiErr.message ||
              'Something went wrong.',
          );
        } else if (err instanceof Error) {
          setFormError(err.message);
        } else {
          setFormError('Unexpected error. Please try again.');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [schema, values, onSubmit],
  );

  const showError = useCallback(
    (name: keyof TValues) => (touched[name] ? errors[name] : undefined),
    [touched, errors],
  );

  return {
    values,
    errors,
    showError,
    formError,
    isSubmitting,
    onChange,
    onBlur,
    handleSubmit,
    setValue,
  };
}

function collectFieldErrors(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path[0] as string,
    message: issue.message,
  }));
}
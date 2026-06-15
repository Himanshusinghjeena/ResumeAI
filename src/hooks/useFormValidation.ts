import { useState, useCallback, useRef, useEffect } from "react";

// ── Validation rule types ──────────────────────────────────────
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  custom?: (value: string) => string | null;
}

export type ValidationRules = Record<string, ValidationRule>;

// ── Validation result ──────────────────────────────────────────
interface ValidationState {
  errors: Record<string, string>;
  touched: Record<string, boolean>;
}

function validateField(value: string, rules: ValidationRule): string | null {
  const trimmed = value.trim();

  if (rules.required && !trimmed) {
    return "This field is required";
  }

  if (!trimmed) return null; // skip further checks if empty & not required

  if (rules.minLength !== undefined && trimmed.length < rules.minLength) {
    return `Must be at least ${rules.minLength} characters`;
  }

  if (rules.maxLength !== undefined && trimmed.length > rules.maxLength) {
    return `Must be at most ${rules.maxLength} characters`;
  }

  if (rules.pattern && !rules.pattern.test(trimmed)) {
    return rules.patternMessage ?? "Invalid format";
  }

  if (rules.custom) {
    return rules.custom(trimmed);
  }

  return null;
}

// ── Hook ───────────────────────────────────────────────────────
export function useFormValidation(rules: ValidationRules) {
  const [state, setState] = useState<ValidationState>({
    errors: {},
    touched: {},
  });

  // Track whether the user has attempted to submit so we can show
  // all errors at once on submit, even for untouched fields.
  const submittedRef = useRef(false);

  /** Validate a single field and update state. Returns the error (if any). */
  const validate = useCallback(
    (name: string, value: string): string | null => {
      const rule = rules[name];
      if (!rule) return null;

      const error = validateField(value, rule);

      setState((prev) => ({
        ...prev,
        errors: error
          ? { ...prev.errors, [name]: error }
          : (() => {
              const next = { ...prev.errors };
              delete next[name];
              return next;
            })(),
      }));

      return error;
    },
    [rules],
  );

  /** Mark a field as touched (show its error if present). */
  const handleBlur = useCallback(
    (name: string, value: string) => {
      setState((prev) => ({ ...prev, touched: { ...prev.touched, [name]: true } }));
      validate(name, value);
    },
    [validate],
  );  // ── Shake state ────────────────────────────────────────────
  const [shakingFields, setShakingFields] = useState<Set<string>>(new Set());
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Trigger shake on errored fields after a failed submit. Auto-clears after 500ms. */
  const triggerShake = useCallback((fieldNames: string[]) => {
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setShakingFields(new Set(fieldNames));
    shakeTimerRef.current = setTimeout(() => setShakingFields(new Set()), 500);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  /** Whether a field should have the shake animation. */
  const isShaking = useCallback(
    (name: string): boolean => shakingFields.has(name),
    [shakingFields],
  );

  /** Validate all fields against a values map. Returns true if valid. Triggers shake on invalid fields. */
  const validateAll = useCallback(
    (values: Record<string, string>): boolean => {
      const newErrors: Record<string, string> = {};
      const newTouched: Record<string, boolean> = {};

      for (const [name, rule] of Object.entries(rules)) {
        newTouched[name] = true;
        const error = validateField(values[name] ?? "", rule);
        if (error) newErrors[name] = error;
      }

      setState({ errors: newErrors, touched: newTouched });
      submittedRef.current = true;

      const errorFields = Object.keys(newErrors);
      if (errorFields.length > 0) {
        triggerShake(errorFields);
      }

      return errorFields.length === 0;
    }, [rules, triggerShake],
  );

  /** Wrapper for form onSubmit — validates all, then calls callback. */
  const handleSubmit = useCallback(
    (values: Record<string, string>, callback: () => void | Promise<void>) => {
      if (validateAll(values)) {
        callback();
      }
    }, [validateAll],
  );

  /** Clear all errors and touched state. */
  const reset = useCallback(() => {
    setState({ errors: {}, touched: {} });
    submittedRef.current = false;
    setShakingFields(new Set());
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
  }, []);


  /** Check if a specific field has a visible error. */
  const getFieldError = useCallback(
    (name: string): string | null => {
      if (!state.touched[name]) return null;
      return state.errors[name] ?? null;
    },
    [state.errors, state.touched],
  );

  /** Whether a field is in an error state. */
  const hasError = useCallback(
    (name: string): boolean => {
      return state.touched[name] && !!state.errors[name];
    },
    [state.errors, state.touched],
  );

  return {
    errors: state.errors,
    touched: state.touched,
    handleBlur,
    validateAll,
    handleSubmit,
    getFieldError,
    hasError,
    isShaking,
    reset,
  };
}

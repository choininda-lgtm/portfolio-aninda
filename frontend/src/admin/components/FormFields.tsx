import type { FieldDef, Errors, Values } from '../forms';

interface Props {
  fields: FieldDef[];
  values: Values;
  errors: Errors;
  onChange: (name: string, value: string | boolean) => void;
  idPrefix?: string;
}

export function FormFields({ fields, values, errors, onChange, idPrefix = 'f' }: Props) {
  return (
    <div className="form-grid">
      {fields.map((f) => {
        const id = `${idPrefix}-${f.name}`;
        const err = errors[f.name];
        const common = { id, 'aria-invalid': Boolean(err), 'aria-describedby': err ? `${id}-err` : f.help ? `${id}-help` : undefined } as const;
        const v = values[f.name];

        if (f.type === 'checkbox') {
          return (
            <div key={f.name} className="field form-grid__full">
              <label className="check" htmlFor={id}>
                <input id={id} type="checkbox" checked={Boolean(v)} onChange={(e) => onChange(f.name, e.target.checked)} />
                {f.label}
              </label>
              {f.help && <span className="field__hint">{f.help}</span>}
            </div>
          );
        }

        return (
          <div key={f.name} className={`field ${f.half ? '' : 'form-grid__full'}`}>
            <label htmlFor={id}>
              {f.label}
              {f.required && <span className="req" aria-hidden="true"> *</span>}
            </label>

            {f.type === 'textarea' ? (
              <textarea {...common} className="textarea" rows={f.rows ?? 4} maxLength={f.max} placeholder={f.placeholder} value={String(v ?? '')} onChange={(e) => onChange(f.name, e.target.value)} />
            ) : f.type === 'select' ? (
              <select {...common} className="select" value={String(v ?? '')} onChange={(e) => onChange(f.name, e.target.value)}>
                {!f.required && <option value="">— tidak dipilih —</option>}
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...common}
                className="input"
                type={f.type === 'number' ? 'number' : f.type}
                step={f.type === 'number' ? f.step ?? 'any' : undefined}
                min={f.type === 'number' ? f.min : undefined}
                max={f.type === 'number' ? f.max : undefined}
                maxLength={f.type !== 'number' ? f.max : undefined}
                placeholder={f.placeholder}
                value={String(v ?? '')}
                onChange={(e) => onChange(f.name, e.target.value)}
              />
            )}

            {err ? (
              <span id={`${id}-err`} className="field__error">
                {err}
              </span>
            ) : (
              f.help && (
                <span id={`${id}-help`} className="field__hint">
                  {f.help}
                </span>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}

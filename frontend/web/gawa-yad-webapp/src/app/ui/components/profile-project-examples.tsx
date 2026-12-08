import { useRef } from 'react';
import type { ProjectExample } from '../../domain/models/contractor';
import { newProjectExample } from '../../data-access/mock-service';
import { Field } from './workspace-ui';
import styles from '../screens/profile-screen.module.scss';

export function ProfileProjectExamples({
  examples,
  onChange,
  validation,
}: {
  examples: ProjectExample[];
  onChange: (examples: ProjectExample[]) => void;
  validation: { name: string; message: string } | null;
}) {
  const addButton = useRef<HTMLButtonElement>(null);
  function update(
    id: string,
    key: 'description' | 'location' | 'approximateValue',
    value: string,
  ) {
    onChange(
      examples.map((example) =>
        example.id === id
          ? {
              ...example,
              [key]: key === 'approximateValue' ? Number(value) : value,
            }
          : example,
      ),
    );
  }
  return (
    <>
      <p className={styles.hint}>
        Optional examples · descriptions and approximate values only. No client
        details or photos.
      </p>
      {!examples.length && (
        <p className={styles.empty}>No project examples yet.</p>
      )}
      {examples.map((example, index) => {
        const required = Boolean(
          example.description.trim() ||
            example.location.trim() ||
            example.approximateValue,
        );
        function field(key: string) {
          const name = 'example-' + example.id + '-' + key;
          return {
            name,
            error: validation?.name === name ? validation.message : undefined,
          };
        }
        return (
          <section
            className={styles.example}
            key={example.id}
            aria-label={'Project example ' + (index + 1)}
          >
            <header>
              <h3>Example {index + 1}</h3>
              <button
                type="button"
                className={styles.remove}
                aria-label={'Remove project example ' + (index + 1)}
                onClick={() => {
                  onChange(examples.filter(({ id }) => id !== example.id));
                  addButton.current?.focus();
                }}
              >
                Remove
              </button>
            </header>
            <div className={styles.exampleFields}>
              <Field
                {...field('description')}
                label="Project description"
                value={example.description}
                pattern={'.*\\S.*'}
                onChange={(value) => update(example.id, 'description', value)}
                required={required}
              />
              <Field
                {...field('location')}
                label="Location"
                value={example.location}
                pattern={'.*\\S.*'}
                onChange={(value) => update(example.id, 'location', value)}
                required={required}
              />
              <Field
                {...field('approximateValue')}
                label="Approximate value (₱)"
                type="number"
                min={1}
                value={example.approximateValue || ''}
                onChange={(value) =>
                  update(example.id, 'approximateValue', value)
                }
                required={required}
              />
            </div>
          </section>
        );
      })}
      <button
        ref={addButton}
        className={styles.secondary}
        type="button"
        onClick={() => onChange([...examples, newProjectExample()])}
      >
        Add project example
      </button>
    </>
  );
}

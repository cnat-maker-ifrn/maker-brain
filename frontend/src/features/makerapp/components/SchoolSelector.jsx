import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { schoolService } from '../services/schoolService';

const SCHOOL_TYPE_OPTIONS = [
  { value: 'public', label: 'Pública' },
  { value: 'private', label: 'Privada' },
];

const INITIAL_NEW_SCHOOL = {
  name: '',
  school_type: 'public',
  city: '',
  state: '',
};

export const SchoolSelector = forwardRef(function SchoolSelector(
  { value, onChange, error, onClearError },
  ref
) {
  const [schools, setSchools] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newSchool, setNewSchool] = useState(INITIAL_NEW_SCHOOL);
  const [newErrors, setNewErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState(null);

  useEffect(() => {
    schoolService
      .list()
      .then(({ data }) => setSchools(data))
      .catch(() => {});
  }, []);

  const validateNewSchool = () => {
    const errs = {};
    if (!newSchool.name || !newSchool.name.trim()) {
      errs.name = 'Informe o nome da escola.';
    }
    if (!newSchool.school_type) {
      errs.school_type = 'Selecione se a escola é pública ou privada.';
    }
    return errs;
  };

  const handleSaveSchool = async () => {
    const errs = validateNewSchool();
    setNewErrors(errs);
    if (Object.keys(errs).length > 0) return null;

    setIsSaving(true);
    try {
      const payload = {
        name: newSchool.name.trim(),
        school_type: newSchool.school_type,
        city: newSchool.city ? newSchool.city.trim() : '',
        state: newSchool.state ? newSchool.state.trim().toUpperCase() : '',
      };
      const { data } = await schoolService.create(payload);
      setSchools((prev) => [...prev, data]);
      onChange(data.id);
      onClearError?.();
      setRecentlyAdded(data.name);
      setIsAdding(false);
      setNewSchool(INITIAL_NEW_SCHOOL);
      setNewErrors({});
      return data;
    } catch (err) {
      const serverErr = err.response?.data;
      if (serverErr && typeof serverErr === 'object') {
        setNewErrors({
          name: serverErr.name?.[0],
          school_type: serverErr.school_type?.[0],
          city: serverErr.city?.[0],
          state: serverErr.state?.[0],
          general:
            serverErr.detail ||
            serverErr.non_field_errors?.[0] ||
            'Erro ao cadastrar a escola. Verifique os campos.',
        });
      } else {
        setNewErrors({ general: 'Erro ao cadastrar a escola. Tente novamente.' });
      }
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  useImperativeHandle(ref, () => ({
    savePendingIfOpen: async () => {
      if (!isAdding) return { ok: true, id: value };
      const saved = await handleSaveSchool();
      if (!saved) return { ok: false, id: value };
      return { ok: true, id: saved.id };
    },
  }));

  return (
    <div className="flex flex-col gap-2">
      {!isAdding ? (
        <>
          <Select
            id="school"
            label="Escola"
            placeholder="Selecione a escola"
            options={[
              ...schools.map((school) => ({
                value: school.id,
                label: `${school.name}${school.school_type ? ` (${school.school_type === 'public' ? 'Pública' : 'Privada'})` : ''}`,
              })),
              { value: '__add_new__', label: '+ Cadastrar nova escola...' },
            ]}
            value={value}
            onChange={(e) => {
              if (e.target.value === '__add_new__') {
                setIsAdding(true);
                setNewErrors({});
              } else {
                onChange(e.target.value);
                onClearError?.();
              }
            }}
            error={error}
          />

          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="text-gray-500">Sua escola não está na lista?</span>
            <button
              type="button"
              onClick={() => {
                setIsAdding(true);
                setNewErrors({});
              }}
              className="font-medium text-forest-600 hover:text-forest-700 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span className="font-bold">+</span> Cadastrar nova escola
            </button>
          </div>

          {recentlyAdded && (
            <p className="rounded-md border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs text-forest-700">
              ✓ Escola <strong>{recentlyAdded}</strong> cadastrada e selecionada!
            </p>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-forest-200 bg-forest-50/40 p-4 space-y-4">
          <div className="flex items-start justify-between border-b border-forest-100 pb-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-forest-600">
                Nova Escola
              </p>
              <h4 className="text-sm font-semibold text-gray-900">Cadastrar escola</h4>
              <p className="text-xs text-gray-500">
                Cadastre a instituição caso ela ainda não conste no sistema.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewErrors({});
              }}
              className="text-xs font-medium text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕ Voltar para a lista
            </button>
          </div>

          {newErrors.general && (
            <p className="rounded-md border border-danger-100 bg-danger-50 px-3 py-2 text-xs text-danger-600">
              {newErrors.general}
            </p>
          )}

          <Input
            id="new_school_name"
            label="Nome da escola *"
            placeholder="Ex: Escola Estadual Floriano Peixoto"
            value={newSchool.name}
            onChange={(e) => {
              setNewSchool((prev) => ({ ...prev, name: e.target.value }));
              setNewErrors((prev) => ({ ...prev, name: undefined }));
            }}
            error={newErrors.name}
            disabled={isSaving}
          />

          <Select
            id="new_school_type"
            label="Tipo de escola *"
            placeholder="Selecione se é pública ou privada"
            options={SCHOOL_TYPE_OPTIONS}
            value={newSchool.school_type}
            onChange={(e) => {
              setNewSchool((prev) => ({ ...prev, school_type: e.target.value }));
              setNewErrors((prev) => ({ ...prev, school_type: undefined }));
            }}
            error={newErrors.school_type}
            disabled={isSaving}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="new_school_city"
              label="Cidade (opcional)"
              placeholder="Ex: Natal"
              value={newSchool.city}
              onChange={(e) => setNewSchool((prev) => ({ ...prev, city: e.target.value }))}
              disabled={isSaving}
            />
            <Input
              id="new_school_state"
              label="Estado / UF (opcional)"
              placeholder="Ex: RN"
              maxLength={2}
              value={newSchool.state}
              onChange={(e) => setNewSchool((prev) => ({ ...prev, state: e.target.value.toUpperCase() }))}
              disabled={isSaving}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-forest-100">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewErrors({});
              }}
              disabled={isSaving}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
            >
              Voltar para seleção
            </button>
            <Button
              type="button"
              isLoading={isSaving}
              onClick={handleSaveSchool}
              className="px-3.5 py-2 text-xs cursor-pointer"
            >
              Cadastrar e selecionar escola
            </Button>
          </div>
        </div>
      )}
    </div>
  );
});

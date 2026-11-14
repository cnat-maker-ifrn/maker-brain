import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { SlotPicker } from './SlotPicker';
import { useCreateVisit } from '../hooks/useCreateVisit';
import { schoolService } from '../services/schoolService';
import { companyService } from '../services/companyService';
import { VISIT_CONSTRAINTS } from '@/frontLib/visitAvailability';

const VISIT_TYPE_OPTIONS = [
  { value: 'fast', label: 'Rápida (até 20 min)' },
  { value: 'childish', label: 'Infantil (até 30 min)' },
  { value: 'technical', label: 'Técnica (até 30 min)' },
];

const REQUESTER_ORIGIN_OPTIONS = [
  { value: 'cnat', label: 'CNAT' },
  { value: 'school', label: 'Escola' },
  { value: 'company', label: 'Empresa' },
  { value: 'external', label: 'Externo' },
];

const DEPARTMENT_OPTIONS = [
  { value: 'diatinf', label: 'DIATINF' },
  { value: 'diaren', label: 'DIAREN' },
  { value: 'diacon', label: 'DIACON' },
  { value: 'diacin', label: 'DIACIN' },
  { value: 'diac', label: 'DIAC' },
];

const SCHOOL_TYPE_OPTIONS = [
  { value: 'public', label: 'Pública' },
  { value: 'private', label: 'Privada' },
];

const INITIAL_VALUES = {
  visit_type: 'fast',
  requester_origin: 'external',
  cnat_department: '',
  school: '',
  company: '',
  forecast_number_of_visitors: '',
  description: '',
};

const INITIAL_NEW_SCHOOL = {
  name: '',
  school_type: 'public',
  city: '',
  state: '',
};

export function CreateVisitForm({ onCreated }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [schedulingDate, setSchedulingDate] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [schools, setSchools] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [isAddingSchool, setIsAddingSchool] = useState(false);
  const [newSchool, setNewSchool] = useState(INITIAL_NEW_SCHOOL);
  const [newSchoolErrors, setNewSchoolErrors] = useState({});
  const [isSavingSchool, setIsSavingSchool] = useState(false);
  const [recentlyAddedSchool, setRecentlyAddedSchool] = useState(null);

  const { createVisit, isSubmitting, serverErrors, isSuccess } = useCreateVisit();

  const errors = { ...fieldErrors, ...serverErrors };
  const maxVisitors = VISIT_CONSTRAINTS[values.visit_type]?.maxVisitors;

  useEffect(() => {
    if (values.requester_origin === 'school' && schools.length === 0) {
      schoolService.list().then(({ data }) => setSchools(data)).catch(() => {});
    }
    if (values.requester_origin === 'company' && companies.length === 0) {
      companyService.list().then(({ data }) => setCompanies(data)).catch(() => {});
    }
  }, [values.requester_origin, schools.length, companies.length]);

  const setField = (field) => (event) => {
    const raw = event.target.value;
    setValues((prev) => ({ ...prev, [field]: raw }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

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
    setNewSchoolErrors(errs);
    if (Object.keys(errs).length > 0) return null;

    setIsSavingSchool(true);
    try {
      const payload = {
        name: newSchool.name.trim(),
        school_type: newSchool.school_type,
        city: newSchool.city ? newSchool.city.trim() : '',
        state: newSchool.state ? newSchool.state.trim().toUpperCase() : '',
      };
      const { data } = await schoolService.create(payload);
      setSchools((prev) => [...prev, data]);
      setValues((prev) => ({ ...prev, school: data.id }));
      setFieldErrors((prev) => ({ ...prev, school: undefined }));
      setRecentlyAddedSchool(data.name);
      setIsAddingSchool(false);
      setNewSchool(INITIAL_NEW_SCHOOL);
      setNewSchoolErrors({});
      return data;
    } catch (err) {
      const serverErr = err.response?.data;
      if (serverErr && typeof serverErr === 'object') {
        setNewSchoolErrors({
          name: serverErr.name?.[0],
          school_type: serverErr.school_type?.[0],
          city: serverErr.city?.[0],
          state: serverErr.state?.[0],
          general: serverErr.detail || serverErr.non_field_errors?.[0] || 'Erro ao cadastrar a escola. Verifique os campos.',
        });
      } else {
        setNewSchoolErrors({ general: 'Erro ao cadastrar a escola. Tente novamente.' });
      }
      return null;
    } finally {
      setIsSavingSchool(false);
    }
  };

  const validate = (schoolOverride) => {
    const nextErrors = {};
    if (!schedulingDate) nextErrors.scheduling_date = 'Escolha um dia e horário.';
    if (!values.forecast_number_of_visitors) {
      nextErrors.forecast_number_of_visitors = 'Informe o número previsto de visitantes.';
    } else if (Number(values.forecast_number_of_visitors) > maxVisitors) {
      nextErrors.forecast_number_of_visitors = `Máximo de ${maxVisitors} visitantes para esse tipo de visita.`;
    }
    const effectiveSchool = schoolOverride !== undefined ? schoolOverride : values.school;
    if (values.requester_origin === 'school' && !effectiveSchool) {
      nextErrors.school = 'Selecione a escola.';
    }
    if (values.requester_origin === 'company' && !values.company) {
      nextErrors.company = 'Selecione a empresa.';
    }
    if (values.requester_origin === 'cnat' && !values.cnat_department) {
      nextErrors.cnat_department = 'Selecione o departamento.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    let selectedSchool = values.school;
    if (values.requester_origin === 'school' && isAddingSchool) {
      const saved = await handleSaveSchool();
      if (!saved) return;
      selectedSchool = saved.id;
    }

    const validationErrors = validate(selectedSchool);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      visit_type: values.visit_type,
      scheduling_date: schedulingDate.toISOString(),
      forecast_number_of_visitors: Number(values.forecast_number_of_visitors),
      requester_origin: values.requester_origin,
      description: values.description || null,
      cnat_department: values.requester_origin === 'cnat' ? values.cnat_department : null,
      school: values.requester_origin === 'school' ? selectedSchool : null,
      company: values.requester_origin === 'company' ? values.company : null,
    };

    const succeeded = await createVisit(payload);
    if (succeeded) onCreated?.();
  };

  if (isSuccess) {
    return (
      <div className="rounded-lg border border-forest-200 bg-forest-50 px-6 py-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest-600">Visita solicitada</p>
        <h2 className="mt-2 text-xl font-semibold text-gray-900">Aguardando aprovação</h2>
        <p className="mt-2 text-sm text-gray-500">
          Você será avisado quando sua visita for aceita ou rejeitada.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {errors.non_field_errors ? (
        <p className="rounded-md border border-danger-100 bg-danger-50 px-4 py-2.5 text-sm text-danger-600">
          {errors.non_field_errors}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="visit_type"
          label="Tipo de visita"
          placeholder="Selecione o tipo"
          options={VISIT_TYPE_OPTIONS}
          value={values.visit_type}
          onChange={setField('visit_type')}
          error={errors.visit_type}
        />
        <Input
          id="forecast_number_of_visitors"
          type="number"
          label={`Nº de visitantes (máx. ${maxVisitors})`}
          value={values.forecast_number_of_visitors}
          onChange={setField('forecast_number_of_visitors')}
          error={errors.forecast_number_of_visitors}
          min={1}
          max={maxVisitors}
        />
      </div>

      <Select
        id="requester_origin"
        label="Origem da solicitação"
        placeholder="Selecione a origem"
        options={REQUESTER_ORIGIN_OPTIONS}
        value={values.requester_origin}
        onChange={setField('requester_origin')}
        error={errors.requester_origin}
      />

      {values.requester_origin === 'cnat' && (
        <Select
          id="cnat_department"
          label="Departamento"
          placeholder="Selecione o departamento"
          options={DEPARTMENT_OPTIONS}
          value={values.cnat_department}
          onChange={setField('cnat_department')}
          error={errors.cnat_department}
        />
      )}

      {values.requester_origin === 'school' && (
        <div className="flex flex-col gap-2">
          {!isAddingSchool ? (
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
                value={values.school}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setIsAddingSchool(true);
                    setNewSchoolErrors({});
                  } else {
                    setField('school')(e);
                  }
                }}
                error={errors.school}
              />

              <div className="flex items-center justify-between text-xs px-0.5">
                <span className="text-gray-500">Sua escola não está na lista?</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingSchool(true);
                    setNewSchoolErrors({});
                  }}
                  className="font-medium text-forest-600 hover:text-forest-700 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span className="font-bold">+</span> Cadastrar nova escola
                </button>
              </div>

              {recentlyAddedSchool && (
                <p className="rounded-md border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs text-forest-700">
                  ✓ Escola <strong>{recentlyAddedSchool}</strong> cadastrada e selecionada!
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
                  <h4 className="text-sm font-semibold text-gray-900">
                    Cadastrar escola
                  </h4>
                  <p className="text-xs text-gray-500">
                    Cadastre a instituição caso ela ainda não conste no sistema.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingSchool(false);
                    setNewSchoolErrors({});
                  }}
                  className="text-xs font-medium text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  ✕ Voltar para a lista
                </button>
              </div>

              {newSchoolErrors.general && (
                <p className="rounded-md border border-danger-100 bg-danger-50 px-3 py-2 text-xs text-danger-600">
                  {newSchoolErrors.general}
                </p>
              )}

              <Input
                id="new_school_name"
                label="Nome da escola *"
                placeholder="Ex: Escola Estadual Floriano Peixoto"
                value={newSchool.name}
                onChange={(e) => {
                  setNewSchool((prev) => ({ ...prev, name: e.target.value }));
                  setNewSchoolErrors((prev) => ({ ...prev, name: undefined }));
                }}
                error={newSchoolErrors.name}
                disabled={isSavingSchool}
              />

              <Select
                id="new_school_type"
                label="Tipo de escola *"
                placeholder="Selecione se é pública ou privada"
                options={SCHOOL_TYPE_OPTIONS}
                value={newSchool.school_type}
                onChange={(e) => {
                  setNewSchool((prev) => ({ ...prev, school_type: e.target.value }));
                  setNewSchoolErrors((prev) => ({ ...prev, school_type: undefined }));
                }}
                error={newSchoolErrors.school_type}
                disabled={isSavingSchool}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  id="new_school_city"
                  label="Cidade (opcional)"
                  placeholder="Ex: Natal"
                  value={newSchool.city}
                  onChange={(e) => setNewSchool((prev) => ({ ...prev, city: e.target.value }))}
                  disabled={isSavingSchool}
                />
                <Input
                  id="new_school_state"
                  label="Estado / UF (opcional)"
                  placeholder="Ex: RN"
                  maxLength={2}
                  value={newSchool.state}
                  onChange={(e) => setNewSchool((prev) => ({ ...prev, state: e.target.value.toUpperCase() }))}
                  disabled={isSavingSchool}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-forest-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingSchool(false);
                    setNewSchoolErrors({});
                  }}
                  disabled={isSavingSchool}
                  className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
                >
                  Voltar para seleção
                </button>
                <Button
                  type="button"
                  isLoading={isSavingSchool}
                  onClick={handleSaveSchool}
                  className="px-3.5 py-2 text-xs cursor-pointer"
                >
                  Cadastrar e selecionar escola
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {values.requester_origin === 'company' && (
        <Select
          id="company"
          label="Empresa"
          placeholder="Selecione a empresa"
          options={companies.map((company) => ({ value: company.id, label: company.name }))}
          value={values.company}
          onChange={setField('company')}
          error={errors.company}
        />
      )}

      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Dia e horário</p>
        <SlotPicker visitType={values.visit_type} value={schedulingDate} onChange={setSchedulingDate} />
        {errors.scheduling_date ? (
          <span className="mt-1 block text-xs text-danger-600">{errors.scheduling_date}</span>
        ) : null}
      </div>

      <Input
        id="description"
        label="Descrição (opcional)"
        value={values.description}
        onChange={setField('description')}
        error={errors.description}
      />

      <Button type="submit" isLoading={isSubmitting} className="mt-2 w-full">
        Solicitar visita
      </Button>
    </form>
  );
}

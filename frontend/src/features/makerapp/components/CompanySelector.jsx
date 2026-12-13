import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { maskCNPJ, unmask } from '@/frontLib/masks';
import { companyService } from '../services/companyService';

const INCUBATED_OPTIONS = [
  { value: 'true', label: 'Sim (Empresa incubada)' },
  { value: 'false', label: 'Não (Empresa não incubada)' },
];

const INITIAL_NEW_COMPANY = {
  name: '',
  cnpj: '',
  is_incubated: '',
};

export const CompanySelector = forwardRef(function CompanySelector(
  { value, onChange, error, onClearError },
  ref
) {
  const [companies, setCompanies] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCompany, setNewCompany] = useState(INITIAL_NEW_COMPANY);
  const [newErrors, setNewErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState(null);

  useEffect(() => {
    companyService
      .list()
      .then(({ data }) => setCompanies(data))
      .catch(() => {});
  }, []);

  const selectedCompany = companies.find((c) => String(c.id) === String(value));

  const validateNewCompany = () => {
    const errs = {};
    if (!newCompany.name || !newCompany.name.trim()) {
      errs.name = 'Informe o nome da empresa.';
    }
    const cnpjDigits = unmask(newCompany.cnpj || '');
    if (cnpjDigits.length > 0 && cnpjDigits.length !== 14) {
      errs.cnpj = 'O CNPJ deve conter 14 dígitos.';
    }
    if (newCompany.is_incubated !== 'true' && newCompany.is_incubated !== 'false') {
      errs.is_incubated = 'Selecione se a empresa é incubada ou não.';
    }
    return errs;
  };

  const handleSaveCompany = async () => {
    const errs = validateNewCompany();
    setNewErrors(errs);
    if (Object.keys(errs).length > 0) return null;

    setIsSaving(true);
    try {
      const cnpjDigits = unmask(newCompany.cnpj || '');
      const payload = {
        name: newCompany.name.trim(),
        cnpj: cnpjDigits || null,
        is_incubated: newCompany.is_incubated === 'true',
      };
      const { data } = await companyService.create(payload);
      setCompanies((prev) => [...prev, data]);
      onChange(data.id);
      onClearError?.();
      setRecentlyAdded(data.name);
      setIsAdding(false);
      setNewCompany(INITIAL_NEW_COMPANY);
      setNewErrors({});
      return data;
    } catch (err) {
      const serverErr = err.response?.data;
      if (serverErr && typeof serverErr === 'object') {
        setNewErrors({
          name: serverErr.name?.[0],
          cnpj: serverErr.cnpj?.[0],
          is_incubated: serverErr.is_incubated?.[0],
          general:
            serverErr.detail ||
            serverErr.non_field_errors?.[0] ||
            'Erro ao cadastrar a empresa. Verifique os campos.',
        });
      } else {
        setNewErrors({ general: 'Erro ao cadastrar a empresa. Tente novamente.' });
      }
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  useImperativeHandle(ref, () => ({
    savePendingIfOpen: async () => {
      if (!isAdding) return { ok: true, id: value };
      const saved = await handleSaveCompany();
      if (!saved) return { ok: false, id: value };
      return { ok: true, id: saved.id };
    },
  }));

  return (
    <div className="flex flex-col gap-2">
      {!isAdding ? (
        <>
          <Select
            id="company"
            label="Empresa"
            placeholder="Selecione a empresa"
            options={[
              ...companies.map((company) => ({
                value: company.id,
                label: `${company.name} (${company.is_incubated ? 'Incubada' : 'Não incubada'})`,
              })),
              { value: '__add_new__', label: '+ Cadastrar nova empresa...' },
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

          {selectedCompany && (
            <div className="flex items-center gap-2 text-xs px-0.5">
              <span className="text-gray-500">Vínculo com incubadora:</span>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                  selectedCompany.is_incubated
                    ? 'bg-forest-100 text-forest-800 border border-forest-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {selectedCompany.is_incubated ? 'Incubada' : 'Não incubada'}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs px-0.5">
            <span className="text-gray-500">Sua empresa não está na lista?</span>
            <button
              type="button"
              onClick={() => {
                setIsAdding(true);
                setNewErrors({});
              }}
              className="font-medium text-forest-600 hover:text-forest-700 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span className="font-bold">+</span> Cadastrar nova empresa
            </button>
          </div>

          {recentlyAdded && (
            <p className="rounded-md border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs text-forest-700">
              ✓ Empresa <strong>{recentlyAdded}</strong> cadastrada e selecionada!
            </p>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-forest-200 bg-forest-50/40 p-4 space-y-4">
          <div className="flex items-start justify-between border-b border-forest-100 pb-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-forest-600">
                Nova Empresa
              </p>
              <h4 className="text-sm font-semibold text-gray-900">Cadastrar empresa</h4>
              <p className="text-xs text-gray-500">
                Cadastre a empresa caso ela ainda não conste no sistema.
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
            id="new_company_name"
            label="Nome da empresa *"
            placeholder="Ex: Inova Maker Soluções LTDA"
            value={newCompany.name}
            onChange={(e) => {
              setNewCompany((prev) => ({ ...prev, name: e.target.value }));
              setNewErrors((prev) => ({ ...prev, name: undefined }));
            }}
            error={newErrors.name}
            disabled={isSaving}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="new_company_cnpj"
              label="CNPJ (opcional)"
              placeholder="00.000.000/0000-00"
              value={newCompany.cnpj}
              onChange={(e) => {
                setNewCompany((prev) => ({ ...prev, cnpj: maskCNPJ(e.target.value) }));
                setNewErrors((prev) => ({ ...prev, cnpj: undefined }));
              }}
              error={newErrors.cnpj}
              disabled={isSaving}
            />

            <Select
              id="new_company_is_incubated"
              label="Empresa incubada? *"
              placeholder="Selecione se é incubada ou não"
              options={INCUBATED_OPTIONS}
              value={newCompany.is_incubated}
              onChange={(e) => {
                setNewCompany((prev) => ({ ...prev, is_incubated: e.target.value }));
                setNewErrors((prev) => ({ ...prev, is_incubated: undefined }));
              }}
              error={newErrors.is_incubated}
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
              onClick={handleSaveCompany}
              className="px-3.5 py-2 text-xs cursor-pointer"
            >
              Cadastrar e selecionar empresa
            </Button>
          </div>
        </div>
      )}
    </div>
  );
});

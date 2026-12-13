import { useAuth } from '@/context/AuthContext';

const SERVICE_TYPE_LABELS = {
  '3d_printing': 'Impressão 3D',
  'laser_cutting': 'Corte a Laser',
  'stamping': 'Estampagem',
};

const SERVICE_MANAGER_GROUPS = ['Owners', 'Managers', 'Scholarship Students'];

function getServiceStatus(service) {
  if (service.is_completed || service.is_closed || service.acceptance_status === 'closed') {
    return {
      key: 'concluido',
      label: 'Concluído',
      style: 'bg-slate-100 text-slate-700 border border-slate-200',
    };
  }
  if (service.acceptance_status === 'accepted') {
    return {
      key: 'em_andamento',
      label: 'Em andamento',
      style: 'bg-forest-100 text-forest-700 border border-forest-200',
    };
  }
  if (service.acceptance_status === 'rejected') {
    return {
      key: 'recusado',
      label: 'Recusado',
      style: 'bg-danger-100 text-danger-600 border border-danger-200',
    };
  }
  return {
    key: 'aguardando_avaliacao',
    label: 'Aguardando avaliação',
    style: 'bg-amber-100 text-amber-800 border border-amber-200',
  };
}

export function ServiceCard({
  service,
  onAccept,
  onReject,
  onComplete,
  onCancel,
  isProcessing = false,
  layout = 'list',
  className = '',
}) {
  const { user } = useAuth();
  const isPrivilegedUser = Boolean(user?.groups?.some((g) => SERVICE_MANAGER_GROUPS.includes(g)));

  const showActions = (onAccept || onReject) && service.acceptance_status === 'pending';
  const canComplete = Boolean(
    onComplete &&
      service.acceptance_status === 'accepted' &&
      !service.is_completed &&
      isPrivilegedUser
  );
  const canCancel = Boolean(
    onCancel &&
      (isPrivilegedUser || service.acceptance_status === 'pending')
  );

  const handleCancel = () => {
    if (window.confirm('Tem certeza de que deseja cancelar esta solicitação de serviço?')) {
      onCancel(service.id);
    }
  };

  const status = getServiceStatus(service);
  const typeLabel = SERVICE_TYPE_LABELS[service.name] || service.name;
  const fileName = service.file ? service.file.split('/').pop() : null;

  if (layout === 'carousel') {
    return (
      <div className={`flex flex-col justify-between border border-gray-200 bg-white rounded-xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-forest-300 transition-all h-full ${className}`}>
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono text-xs uppercase tracking-wider text-forest-600 font-semibold">
                Serviço
              </span>
              <span className="text-gray-300">•</span>
              <p className="text-base font-medium text-gray-900 truncate">{typeLabel}</p>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${status.style}`}>
              {status.label}
            </span>
          </div>

          {service.requester_name && (
            <p className="text-xs sm:text-sm text-gray-500">
              Solicitante: <span className="font-medium text-gray-700">{service.requester_name}</span>
            </p>
          )}

          <p className="text-xs sm:text-sm text-gray-600 line-clamp-3 break-words">
            {service.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-gray-500 border-t border-gray-100">
            <span className="inline-flex items-center gap-1 font-medium text-gray-700">
              Quantidade: <span className="text-forest-700 font-semibold">{service.quantity}</span>
            </span>

            {service.school_name && (
              <span>
                Escola: <span className="font-medium text-gray-700">{service.school_name}</span>
              </span>
            )}

            {service.company_name && (
              <span>
                Empresa: <span className="font-medium text-gray-700">{service.company_name}</span>
                {service.company_is_incubated !== null && service.company_is_incubated !== undefined && (
                  <span className="text-gray-500"> ({service.company_is_incubated ? 'Incubada' : 'Não incubada'})</span>
                )}
              </span>
            )}

            {service.cnat_department && (
              <span>
                Dep: <span className="font-medium text-gray-700 uppercase">{service.cnat_department}</span>
              </span>
            )}

            {fileName && (
              <span className="inline-flex items-center gap-1 text-forest-600 max-w-[180px] sm:max-w-xs truncate">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                {service.file.startsWith('http') || service.file.startsWith('/') ? (
                  <a
                    href={service.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline truncate"
                    title={fileName}
                  >
                    {fileName}
                  </a>
                ) : (
                  <span className="truncate" title={fileName}>{fileName}</span>
                )}
              </span>
            )}
          </div>
        </div>

        {(showActions || canComplete || canCancel) && (
          <div className="flex items-center gap-2 pt-3 mt-3 border-t border-gray-100 flex-wrap">
            {showActions && onAccept && (
              <button
                type="button"
                onClick={() => onAccept(service.id)}
                disabled={isProcessing}
                className="flex-1 px-3 py-1.5 rounded-md bg-forest-600 text-white text-xs font-medium hover:bg-forest-500 disabled:opacity-50 transition-colors text-center"
              >
                Aceitar
              </button>
            )}
            {showActions && onReject && (
              <button
                type="button"
                onClick={() => onReject(service.id)}
                disabled={isProcessing}
                className="flex-1 px-3 py-1.5 rounded-md border border-danger-500 text-danger-600 hover:bg-danger-50 disabled:opacity-50 text-xs font-medium transition-colors text-center"
              >
                Rejeitar
              </button>
            )}
            {canComplete && (
              <button
                type="button"
                onClick={() => onComplete(service.id)}
                disabled={isProcessing}
                className="flex-1 px-3 py-1.5 rounded-md bg-forest-600 text-white text-xs font-medium hover:bg-forest-500 disabled:opacity-50 transition-colors text-center"
              >
                Concluir serviço
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isProcessing}
                className={`${showActions || canComplete ? '' : 'w-full'} px-3 py-1.5 rounded-md border border-danger-300 text-danger-600 hover:bg-danger-50 disabled:opacity-50 text-xs font-medium transition-colors text-center`}
              >
                Cancelar
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border border-gray-200 bg-white rounded-lg p-4 shadow-sm hover:border-forest-200 transition-colors ${className}`}>
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-forest-600 font-semibold">
            Serviço
          </span>
          <span className="text-gray-300">•</span>
          <p className="text-base font-medium text-gray-900 truncate">{typeLabel}</p>
        </div>

        {service.requester_name && (
          <p className="text-sm text-gray-500">
            Solicitante: <span className="font-medium text-gray-700">{service.requester_name}</span>
          </p>
        )}

        <p className="text-sm text-gray-600 line-clamp-2 break-words">
          {service.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1 font-medium text-gray-700">
            Quantidade: <span className="text-forest-700 font-semibold">{service.quantity}</span>
          </span>

          {service.school_name && (
            <span>
              Escola: <span className="font-medium text-gray-700">{service.school_name}</span>
            </span>
          )}

          {service.company_name && (
            <span>
              Empresa: <span className="font-medium text-gray-700">{service.company_name}</span>
              {service.company_is_incubated !== null && service.company_is_incubated !== undefined && (
                <span className="text-gray-500"> ({service.company_is_incubated ? 'Incubada' : 'Não incubada'})</span>
              )}
            </span>
          )}

          {service.cnat_department && (
            <span>
              Departamento: <span className="font-medium text-gray-700 uppercase">{service.cnat_department}</span>
            </span>
          )}

          {fileName && (
            <span className="inline-flex items-center gap-1 text-forest-600 max-w-[180px] sm:max-w-xs truncate">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              {service.file.startsWith('http') || service.file.startsWith('/') ? (
                <a
                  href={service.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline truncate"
                  title={fileName}
                >
                  {fileName}
                </a>
              ) : (
                <span className="truncate" title={fileName}>{fileName}</span>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 self-stretch sm:self-center shrink-0 border-t border-gray-100 pt-3 sm:border-t-0 sm:pt-0">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.style}`}>
          {status.label}
        </span>

        {(showActions || canComplete || canCancel) && (
          <div className="flex items-center gap-2 flex-wrap">
            {showActions && onAccept && (
              <button
                type="button"
                onClick={() => onAccept(service.id)}
                disabled={isProcessing}
                className="px-3.5 py-1.5 rounded-md bg-forest-600 text-white text-xs sm:text-sm font-medium hover:bg-forest-500 disabled:opacity-50 transition-colors"
              >
                Aceitar
              </button>
            )}
            {showActions && onReject && (
              <button
                type="button"
                onClick={() => onReject(service.id)}
                disabled={isProcessing}
                className="px-3.5 py-1.5 rounded-md border border-danger-500 text-danger-600 hover:bg-danger-50 disabled:opacity-50 text-xs sm:text-sm font-medium transition-colors"
              >
                Rejeitar
              </button>
            )}
            {canComplete && (
              <button
                type="button"
                onClick={() => onComplete(service.id)}
                disabled={isProcessing}
                className="px-3.5 py-1.5 rounded-md bg-forest-600 text-white text-xs sm:text-sm font-medium hover:bg-forest-500 disabled:opacity-50 transition-colors"
              >
                Concluir serviço
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={isProcessing}
                className="px-3.5 py-1.5 rounded-md border border-danger-300 text-danger-600 hover:bg-danger-50 disabled:opacity-50 text-xs sm:text-sm font-medium transition-colors"
              >
                Cancelar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

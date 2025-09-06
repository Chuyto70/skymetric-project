export const StatusBadge = ({ statusName }: { statusName: string }) => {
    const statusColorMap: { [key: string]: string } = {
        'Documentación Pendiente': 'bg-yellow-100 text-yellow-800 border-yellow-300',
        'En Bodega': 'bg-blue-100 text-blue-800 border-blue-300',
        'Carga Volada': 'bg-green-100 text-green-800 border-green-300',
        'Aterrizado': 'bg-purple-100 text-purple-800 border-purple-300',
        'Auditado': 'bg-gray-200 text-gray-800 border-gray-400',
        'Cancelada': 'bg-red-100 text-red-800 border-red-300',
    };
    const color = statusColorMap[statusName] || 'bg-gray-100 text-gray-800';

    return (
        <span className={`px-3 py-1 text-sm font-medium rounded-full border whitespace-nowrap ${color}`}>
            {statusName}
        </span>
    );
};
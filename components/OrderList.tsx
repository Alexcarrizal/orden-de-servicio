import React, { useState, useMemo, useEffect } from 'react';
import { ServiceOrderWithClient, OrderStatus } from '../types';
import { Card } from './common/Card';
import { STATUS_COLORS, ORDER_STATUSES } from '../constants';
import { 
    MagnifyingGlassIcon, 
    PlusCircleIcon, 
    PencilIcon,
    QueueListIcon,
    ArchiveBoxIcon,
    CheckCircleIcon,
    WrenchScrewdriverIcon,
    SparklesIcon,
    XCircleIcon,
    ExclamationTriangleIcon
} from './common/Icons';


interface OrderListProps {
  orders: ServiceOrderWithClient[];
  onSelectOrder: (id: string) => void;
  onNewOrder: () => void;
  initialFilter: string;
  onFilterChange: (filter: string) => void;
}

const OrderRow: React.FC<{ order: ServiceOrderWithClient; onSelectOrder: (id: string) => void }> = ({ order, onSelectOrder }) => {
    const statusColor = STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200';

    return (
        <tr className="bg-white border-b dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                {order.id}
            </td>
            <td className="px-6 py-4">
                {order.client.name}
            </td>
            <td className="px-6 py-4 hidden md:table-cell">
                {order.device.type} - {order.device.brand}
            </td>
            <td className="px-6 py-4 hidden lg:table-cell">
                {new Date(order.entryDate).toLocaleDateString('es-MX')}
            </td>
            <td className="px-6 py-4 hidden md:table-cell">
                {order.assignedTechnician}
            </td>
            <td className="px-6 py-4">
                <span className={`text-xs font-medium me-2 px-2.5 py-0.5 rounded ${statusColor}`}>
                    {order.status}
                </span>
            </td>
            <td className="px-6 py-4 text-right">
                <button
                    onClick={() => onSelectOrder(order.id)}
                    className="font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                >
                    <PencilIcon className="h-4 w-4 mr-1" /> Ver / Editar
                </button>
            </td>
        </tr>
    );
};

export const OrderList: React.FC<OrderListProps> = ({ orders, onSelectOrder, onNewOrder, initialFilter, onFilterChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialFilter);

  useEffect(() => {
    setStatusFilter(initialFilter);
  }, [initialFilter]);

  const handleFilterClick = (newFilter: string) => {
    setStatusFilter(newFilter);
    onFilterChange(newFilter);
  };

  const statusIcons: Record<OrderStatus, React.FC<{className?: string}>> = {
    [OrderStatus.Pending]: MagnifyingGlassIcon,
    [OrderStatus.Approved]: CheckCircleIcon,
    [OrderStatus.InProgress]: WrenchScrewdriverIcon,
    [OrderStatus.Repaired]: SparklesIcon,
    [OrderStatus.NotRepaired]: ExclamationTriangleIcon,
    [OrderStatus.Delivered]: ArchiveBoxIcon,
    [OrderStatus.Cancelled]: XCircleIcon,
  };

  const STATUS_BUTTON_COLORS: Record<OrderStatus, { active: string; inactive: string; focus: string; }> = {
      [OrderStatus.Pending]: {
        active: 'bg-yellow-500 text-white shadow-md',
        inactive: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-200 dark:hover:bg-yellow-900/60',
        focus: 'focus:ring-yellow-500',
      },
      [OrderStatus.Approved]: {
        active: 'bg-blue-500 text-white shadow-md',
        inactive: 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-200 dark:hover:bg-blue-900/60',
        focus: 'focus:ring-blue-500',
      },
      [OrderStatus.InProgress]: {
        active: 'bg-indigo-500 text-white shadow-md',
        inactive: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-200 dark:hover:bg-indigo-900/60',
        focus: 'focus:ring-indigo-500',
      },
      [OrderStatus.Repaired]: {
        active: 'bg-green-500 text-white shadow-md',
        inactive: 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-200 dark:hover:bg-green-900/60',
        focus: 'focus:ring-green-500',
      },
      [OrderStatus.NotRepaired]: {
        active: 'bg-orange-500 text-white shadow-md',
        inactive: 'bg-orange-100 text-orange-800 hover:bg-orange-200 dark:bg-orange-900/40 dark:text-orange-200 dark:hover:bg-orange-900/60',
        focus: 'focus:ring-orange-500',
      },
      [OrderStatus.Delivered]: {
        active: 'bg-slate-500 text-white shadow-md',
        inactive: 'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600',
        focus: 'focus:ring-slate-500',
      },
      [OrderStatus.Cancelled]: {
        active: 'bg-red-500 text-white shadow-md',
        inactive: 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-200 dark:hover:bg-red-900/60',
        focus: 'focus:ring-red-500',
      },
  };

  const baseButtonClasses = 'flex items-center text-sm font-medium px-4 py-2 rounded-full transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800';


  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch =
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.device.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesStatus = false;
      if (statusFilter === 'Todos') {
          matchesStatus = true;
      } else if (statusFilter === 'Abiertas') {
          matchesStatus = ![OrderStatus.Delivered, OrderStatus.Cancelled].includes(order.status);
      } else if (statusFilter === 'Cerradas') {
          matchesStatus = [OrderStatus.Delivered, OrderStatus.Cancelled].includes(order.status);
      } else {
          matchesStatus = order.status === statusFilter;
      }

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <Card>
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
          <div className="w-full md:w-1/2 lg:w-2/3">
            <label htmlFor="search-orders" className="sr-only">Buscar</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                 <MagnifyingGlassIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              </div>
              <input
                type="text"
                id="search-orders"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                placeholder="Buscar por N° Orden, Cliente, N° Serie..."
              />
            </div>
          </div>
          <button
            onClick={onNewOrder}
            className="w-full md:w-auto flex-shrink-0 flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
          >
           <PlusCircleIcon className="h-5 w-5 mr-2" />
            Nueva Orden
          </button>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex flex-wrap items-center gap-3">
                <button
                    onClick={() => handleFilterClick('Todos')}
                    className={`${baseButtonClasses} ${
                        statusFilter === 'Todos'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
                    } focus:ring-blue-600`}
                >
                    <QueueListIcon className="h-5 w-5 mr-2" />
                    Todos
                </button>
                {ORDER_STATUSES.map(status => {
                    const Icon = statusIcons[status];
                    const isActive = statusFilter === status;
                    const colors = STATUS_BUTTON_COLORS[status];
                    return (
                        <button
                            key={status}
                            onClick={() => handleFilterClick(status)}
                            className={`${baseButtonClasses} ${isActive ? colors.active : colors.inactive} ${colors.focus}`}
                        >
                            <Icon className="h-5 w-5 mr-2" />
                            {status}
                        </button>
                    );
                })}
            </div>
        </div>
      </Card>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg dark:border dark:border-slate-700">
        <table className="w-full text-sm text-left rtl:text-right text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-3">N° Orden</th>
              <th scope="col" className="px-6 py-3">Cliente</th>
              <th scope="col" className="px-6 py-3 hidden md:table-cell">Equipo</th>
              <th scope="col" className="px-6 py-3 hidden lg:table-cell">F. Ingreso</th>
              <th scope="col" className="px-6 py-3 hidden md:table-cell">Técnico</th>
              <th scope="col" className="px-6 py-3">Estado</th>
              <th scope="col" className="px-6 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
                filteredOrders.map(order => <OrderRow key={order.id} order={order} onSelectOrder={onSelectOrder} />)
            ) : (
                <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-500 dark:text-slate-400">
                        No se encontraron órdenes que coincidan con los filtros.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
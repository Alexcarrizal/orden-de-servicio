import React, { useState, useMemo } from 'react';
import { Client, ServiceOrderWithClient } from '../../types';
import { Card } from '../common/Card';
import { MagnifyingGlassIcon, StarIcon, UsersIcon, ChevronDownIcon, ChevronRightIcon, PencilIcon } from '../common/Icons';
import { FREQUENT_CLIENT_VISITS, STATUS_COLORS } from '../../constants';

interface ClientListProps {
  clients: Client[];
  orders: ServiceOrderWithClient[];
  onSelectOrder: (id: string) => void;
}

export const ClientList: React.FC<ClientListProps> = ({ clients, orders, onSelectOrder }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedClientId, setExpandedClientId] = useState<string | null>(null);

  const clientOrderCount = useMemo(() => {
    const counts = new Map<string, number>();
    orders.forEach(order => {
        counts.set(order.clientId, (counts.get(order.clientId) || 0) + 1);
    });
    return counts;
  }, [orders]);

  const filteredClients = useMemo(() => {
    return clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a,b) => b.visitCount - a.visitCount);
  }, [clients, searchTerm]);

  return (
    <div className="p-4 sm:p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
            <UsersIcon className="h-7 w-7 mr-3 text-blue-600 dark:text-blue-400"/>
            Historial de Clientes
        </h1>
      <Card>
        <div className="w-full md:w-1/2 lg:w-2/3">
            <label htmlFor="search-clients" className="sr-only">Buscar Clientes</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <MagnifyingGlassIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </div>
                <input
                    type="text"
                    id="search-clients"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-2.5 dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                    placeholder="Buscar por Nombre, Teléfono o Email..."
                />
            </div>
        </div>
      </Card>

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg dark:border dark:border-slate-700">
        <table className="w-full text-sm text-left rtl:text-right text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-3">Nombre</th>
              <th scope="col" className="px-6 py-3">Teléfono</th>
              <th scope="col" className="px-6 py-3 hidden md:table-cell">Email</th>
              <th scope="col" className="px-6 py-3 text-center">Visitas</th>
              <th scope="col" className="px-6 py-3 text-center">Órdenes</th>
              <th scope="col" className="px-6 py-3">Estatus</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.length > 0 ? (
                filteredClients.map(client => {
                    const isExpanded = expandedClientId === client.id;
                    const clientOrders = isExpanded ? orders.filter(o => o.clientId === client.id).sort((a,b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()) : [];
                    const isFrequent = client.visitCount >= FREQUENT_CLIENT_VISITS;

                    return (
                        <React.Fragment key={client.id}>
                            <tr onClick={() => setExpandedClientId(isExpanded ? null : client.id)} className="bg-white border-b dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap flex items-center">
                                    {isExpanded ? <ChevronDownIcon className="h-4 w-4 mr-2 flex-shrink-0" /> : <ChevronRightIcon className="h-4 w-4 mr-2 flex-shrink-0" />}
                                    {client.name}
                                </td>
                                <td className="px-6 py-4">{client.phone}</td>
                                <td className="px-6 py-4 hidden md:table-cell">{client.email || '-'}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">{client.visitCount}</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">{clientOrderCount.get(client.id) || 0}</span>
                                </td>
                                <td className="px-6 py-4">
                                    {isFrequent && (
                                        <span className="inline-flex items-center bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full dark:bg-yellow-900/60 dark:text-yellow-200">
                                            <StarIcon className="w-3 h-3 me-1.5" />
                                            Frecuente
                                        </span>
                                    )}
                                </td>
                            </tr>
                            {isExpanded && (
                                <tr className="bg-slate-50 dark:bg-slate-900/50">
                                    <td colSpan={6} className="p-0">
                                        <div className="p-4 mx-4 my-2 border dark:border-slate-700 rounded-lg">
                                            <h4 className="font-semibold text-sm text-slate-600 dark:text-slate-300 mb-2">Historial de Órdenes</h4>
                                            {clientOrders.length > 0 ? (
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-xs">
                                                        <thead className="text-left text-slate-600 dark:text-slate-400">
                                                            <tr>
                                                                <th className="py-2 px-3">N° Orden</th>
                                                                <th className="py-2 px-3">Equipo</th>
                                                                <th className="py-2 px-3">F. Ingreso</th>
                                                                <th className="py-2 px-3">Estado</th>
                                                                <th className="py-2 px-3"></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                                        {clientOrders.map(order => {
                                                            const statusColor = STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-800';
                                                            return(
                                                                <tr key={order.id} className="hover:bg-slate-100 dark:hover:bg-slate-800">
                                                                    <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">{order.id}</td>
                                                                    <td className="py-2 px-3">{order.device.type} - {order.device.brand}</td>
                                                                    <td className="py-2 px-3">{new Date(order.entryDate).toLocaleDateString('es-MX')}</td>
                                                                    <td className="py-2 px-3">
                                                                        <span className={`font-medium px-2 py-0.5 rounded text-[11px] ${statusColor}`}>{order.status}</span>
                                                                    </td>
                                                                    <td className="py-2 px-3 text-right">
                                                                        <button
                                                                            onClick={(e) => { e.stopPropagation(); onSelectOrder(order.id); }}
                                                                            className="font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                                                                        >
                                                                            <PencilIcon className="h-3 w-3 mr-1" /> Ver
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            )
                                                        })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-500 dark:text-slate-400 p-4 text-center">Este cliente no tiene órdenes registradas.</p>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </React.Fragment>
                    );
                })
            ) : (
                <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-500 dark:text-slate-400">
                        No se encontraron clientes.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
import React, { useMemo } from 'react';
import { ServiceOrderWithClient, OrderStatus } from '../types';
import { Card } from './common/Card';
import { ClockIcon, CheckCircleIcon, ExclamationTriangleIcon, WrenchScrewdriverIcon } from './common/Icons';

interface DashboardProps {
    orders: ServiceOrderWithClient[];
    onViewOrder: (orderId: string) => void;
    onFilterOrders: (filter: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ orders, onViewOrder, onFilterOrders }) => {

    const stats = useMemo(() => {
        const open = orders.filter(o => ![OrderStatus.Delivered, OrderStatus.Cancelled].includes(o.status)).length;
        const closed = orders.filter(o => [OrderStatus.Delivered, OrderStatus.Cancelled].includes(o.status)).length;
        const notRepaired = orders.filter(o => o.status === OrderStatus.NotRepaired).length;
        return { open, closed, notRepaired };
    }, [orders]);

    const recentActivity = useMemo(() => {
        return orders
            .flatMap(order => order.history.map(h => ({ ...h, orderId: order.id, clientName: order.client.name })))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5);
    }, [orders]);


    return (
        <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <button onClick={() => onFilterOrders('Abiertas')} className="w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg">
                    <Card className="flex items-center p-6 h-full hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full mr-4">
                            <WrenchScrewdriverIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Órdenes Abiertas</p>
                            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.open}</p>
                        </div>
                    </Card>
                </button>
                 <button onClick={() => onFilterOrders('Cerradas')} className="w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg">
                    <Card className="flex items-center p-6 h-full hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                        <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full mr-4">
                            <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Órdenes Cerradas</p>
                            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.closed}</p>
                        </div>
                    </Card>
                </button>
                 <button onClick={() => onFilterOrders(OrderStatus.NotRepaired)} className="w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 rounded-lg">
                    <Card className="flex items-center p-6 h-full hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
                        <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full mr-4">
                            <ExclamationTriangleIcon className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Órdenes No Reparadas</p>
                            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">
                                {stats.notRepaired}
                            </p>
                        </div>
                    </Card>
                </button>
            </div>
            
             <Card>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Actividad Reciente</h3>
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                    {recentActivity.map((activity, index) => (
                        <li key={index} className="py-3 flex items-start space-x-4">
                            <div className="bg-slate-100 dark:bg-slate-700 p-2 rounded-full">
                                <ClockIcon className="h-5 w-5 text-slate-500 dark:text-slate-400"/>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-slate-800 dark:text-slate-200">
                                    <span className="font-semibold">{activity.user}</span> {activity.change.toLowerCase().replace('estado cambiado', 'cambió el estado')}
                                    <button onClick={() => onViewOrder(activity.orderId)} className="ml-2 text-blue-600 hover:underline dark:text-blue-400 dark:hover:underline text-sm">
                                      (Orden {activity.orderId} - {activity.clientName})
                                    </button>
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {new Date(activity.date).toLocaleString('es-MX')}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
};
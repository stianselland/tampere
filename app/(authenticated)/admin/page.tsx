import { Card } from "@/components/ui/card";
import { getAdminStats } from "@/actions/admin";
import { Users, CreditCard, TrendingUp, UserCheck } from "lucide-react";

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Free Users",
      value: stats.freeUsers,
      icon: UserCheck,
      color: "bg-gray-500",
    },
    {
      title: "Pro Users",
      value: stats.proUsers,
      icon: CreditCard,
      color: "bg-green-500",
    },
    {
      title: "Conversion Rate",
      value: stats.totalUsers > 0
        ? `${((stats.proUsers / stats.totalUsers) * 100).toFixed(1)}%`
        : "0%",
      icon: TrendingUp,
      color: "bg-purple-500",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.title} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="space-y-3">
          <a
            href="/admin/users"
            className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Manage Users</p>
                <p className="text-sm text-gray-600">View and manage all registered users</p>
              </div>
              <Users className="h-5 w-5 text-gray-400" />
            </div>
          </a>

          <a
            href="/admin/activity"
            className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Activity Log</p>
                <p className="text-sm text-gray-600">View all admin actions and system events</p>
              </div>
              <Users className="h-5 w-5 text-gray-400" />
            </div>
          </a>
        </div>
      </Card>
    </div>
  );
}
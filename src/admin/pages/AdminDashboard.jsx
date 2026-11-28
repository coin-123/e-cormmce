
import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Products",
    value: "—",
    description: "Products in your store",
    icon: "📦",
  },
  {
    title: "Total Orders",
    value: "—",
    description: "Customer orders",
    icon: "🛍️",
  },
  {
    title: "Total Customers",
    value: "—",
    description: "Registered customers",
    icon: "👥",
  },
  {
    title: "Total Revenue",
    value: "—",
    description: "Revenue from paid orders",
    icon: "💰",
  },
];

const quickActions = [
  {
    title: "Manage Products",
    description: "Add, edit and manage your store products.",
    link: "/admin/products",
    icon: "📦",
  },
  {
    title: "Manage Orders",
    description: "View customer orders and update their status.",
    link: "/admin/orders",
    icon: "🛍️",
  },
  {
    title: "Manage Customers",
    description: "View your registered customers.",
    link: "/admin/customers",
    icon: "👥",
  },
];

function AdminDashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome section */}
      <section>
        <h2 className="text-2xl font-bold text-slate-800">
          Welcome to your Dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Here's an overview of your e-commerce store.
        </p>
      </section>

      {/* Statistics cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <span className="text-2xl">{stat.icon}</span>
            </div>

            <h3 className="mt-5 text-3xl font-bold text-slate-800">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              {stat.description}
            </p>
          </div>
        ))}
      </section>

      {/* Quick actions */}
      <section>
        <h3 className="mb-5 text-lg font-bold text-slate-800">
          Quick Actions
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.link}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-3xl">{action.icon}</span>

              <h4 className="mt-4 font-semibold text-slate-800">
                {action.title}
              </h4>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {action.description}
              </p>

              <span className="mt-5 inline-block text-sm font-semibold text-indigo-600">
                Open section →
              </span>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}

export default AdminDashboard;

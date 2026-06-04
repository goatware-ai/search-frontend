import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../utils/api';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getDashboardStats();
        if (response.success) {
          setStats(response.data);
        } else {
          throw new Error(response.error || 'Failed to fetch stats');
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message || 'Failed to load dashboard statistics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p className="font-medium">Error:</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const StatCard = ({ title, value, icon, color = 'blue', link, subtitle, trend }) => {
    const colorConfigs = {
      blue: {
        bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
        iconBg: 'bg-blue-500',
        border: 'border-blue-200',
        text: 'text-blue-700',
        value: 'text-blue-900'
      },
      green: {
        bg: 'bg-gradient-to-br from-green-50 to-green-100',
        iconBg: 'bg-green-500',
        border: 'border-green-200',
        text: 'text-green-700',
        value: 'text-green-900'
      },
      orange: {
        bg: 'bg-gradient-to-br from-orange-50 to-orange-100',
        iconBg: 'bg-orange-500',
        border: 'border-orange-200',
        text: 'text-orange-700',
        value: 'text-orange-900'
      },
      purple: {
        bg: 'bg-gradient-to-br from-purple-50 to-purple-100',
        iconBg: 'bg-purple-500',
        border: 'border-purple-200',
        text: 'text-purple-700',
        value: 'text-purple-900'
      },
      indigo: {
        bg: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
        iconBg: 'bg-indigo-500',
        border: 'border-indigo-200',
        text: 'text-indigo-700',
        value: 'text-indigo-900'
      },
      gray: {
        bg: 'bg-gradient-to-br from-gray-50 to-gray-100',
        iconBg: 'bg-gray-500',
        border: 'border-gray-200',
        text: 'text-gray-700',
        value: 'text-gray-900'
      }
    };

    const config = colorConfigs[color] || colorConfigs.blue;

    const content = (
      <div className={`relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border ${config.border} group`}>
        {/* Decorative gradient overlay */}
        <div className={`absolute top-0 right-0 w-32 h-32 ${config.bg} opacity-50 rounded-full -mr-16 -mt-16 blur-2xl`}></div>
        
        <div className="relative p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className={`text-sm font-medium ${config.text} mb-1`}>{title}</p>
              {subtitle && (
                <p className="text-xs text-gray-500 mb-2">{subtitle}</p>
              )}
              <p className={`text-4xl font-bold ${config.value} mb-2`}>
                {typeof value === 'number' ? value.toLocaleString() : value}
              </p>
              {trend && (
                <div className="flex items-center gap-1 text-xs">
                  {trend > 0 ? (
                    <>
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                      <span className="text-green-600 font-medium">+{trend}</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                      </svg>
                      <span className="text-red-600 font-medium">{trend}</span>
                    </>
                  )}
                </div>
              )}
            </div>
            {icon && (
              <div className={`${config.iconBg} p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <div className="text-white">
                  {icon}
                </div>
              </div>
            )}
          </div>
          {link && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <Link 
                to={link}
                className={`text-sm font-medium ${config.text} hover:underline flex items-center gap-1 group-hover:gap-2 transition-all`}
              >
                View Details
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </div>
    );

    return content;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-6 sm:p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Dashboard Overview</h1>
            <p className="text-blue-100 text-sm sm:text-base">Welcome back! Here's what's happening with your contacts.</p>
          </div>
          <div className="hidden sm:block">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Statistics - Main Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Contact Statistics
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Total Contacts"
            value={stats.contacts.total}
            subtitle="All saved contacts"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            }
            color="blue"
            link="/contacts"
          />
          <StatCard
            title="With Email"
            value={stats.contacts.withEmail}
            subtitle="Ready to contact"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            }
            color="green"
            link="/contacts"
          />
          <StatCard
            title="Sent"
            value={stats.contacts.sent}
            subtitle="Already contacted"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="purple"
            link="/sent"
          />
          <StatCard
            title="No Email"
            value={stats.contacts.withoutEmail}
            subtitle="Missing contact info"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            }
            color="orange"
            link="/no-email"
          />
        </div>
        <div className="mt-4 sm:mt-6">
          <StatCard
            title="Recent Activity"
            value={stats.contacts.recent}
            subtitle="New contacts in last 7 days"
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            color="indigo"
          />
        </div>
      </div>

      {/* User & System Statistics - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Statistics */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Users
            </h2>
            <Link 
              to="/admin/users"
              className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              Manage
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Users"
              value={stats.users.total}
              color="blue"
            />
            <StatCard
              title="Admins"
              value={stats.users.admins}
              color="purple"
            />
            <StatCard
              title="Regular Users"
              value={stats.users.regular}
              color="gray"
            />
          </div>
        </div>

        {/* Cache Statistics */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
              </svg>
              Cache Performance
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Entries"
              value={stats.cache.total}
              subtitle="Cached responses"
              color="blue"
            />
            <StatCard
              title="Active"
              value={stats.cache.active}
              subtitle="Valid cache"
              color="green"
            />
            <StatCard
              title="Expired"
              value={stats.cache.expired}
              subtitle="Needs refresh"
              color="orange"
            />
          </div>
        </div>
      </div>

      {/* Top Countries */}
      {stats.topCountries && stats.topCountries.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Top Countries
            </h2>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="space-y-4">
              {stats.topCountries.map((item, index) => {
                const percentage = stats.contacts.total > 0 
                  ? Math.round((item.count / stats.contacts.total) * 100) 
                  : 0;
                return (
                  <div key={item.country} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-lg font-bold text-white ${
                          index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                          index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                          index === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-500' :
                          'bg-gradient-to-br from-blue-400 to-blue-600'
                        } shadow-md`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{item.country}</p>
                          <p className="text-xs text-gray-500">{percentage}% of total contacts</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{item.count}</p>
                        <p className="text-xs text-gray-500">contacts</p>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                          index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                          index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600' :
                          'bg-gradient-to-r from-blue-400 to-blue-600'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;


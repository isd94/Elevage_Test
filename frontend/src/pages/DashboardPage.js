import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { statsAPI, seedAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Beef,
  Users,
  UserCheck,
  Tag,
  TrendingUp,
  Truck,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  RefreshCw,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchStats = async () => {
    try {
      const response = await statsAPI.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      await seedAPI.seedDemo();
      toast.success('Donnees de demonstration creees');
      fetchStats();
    } catch (error) {
      toast.error('Erreur lors de la creation des donnees');
    } finally {
      setSeeding(false);
    }
  };

  const statusColors = {
    active: 'bg-green-100 text-green-800 border-green-200',
    lost: 'bg-orange-100 text-orange-800 border-orange-200',
    stolen: 'bg-red-100 text-red-800 border-red-200',
    slaughtered: 'bg-gray-100 text-gray-800 border-gray-200',
    pending: 'bg-blue-100 text-blue-800 border-blue-200',
    sold: 'bg-purple-100 text-purple-800 border-purple-200'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
            {t('welcome')}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-gray-600 mt-1">{t('welcomeMessage')}</p>
        </div>
        <div className="flex gap-3">
          {user?.role === 'admin' && (
            <Button
              variant="outline"
              onClick={handleSeedData}
              disabled={seeding}
              data-testid="seed-data-btn"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${seeding ? 'animate-spin' : ''}`} />
              {seeding ? 'Creation...' : 'Creer donnees demo'}
            </Button>
          )}
          {(user?.role === 'agent' || user?.role === 'admin') && (
            <Button
              className="bg-[#1E4620] hover:bg-[#163818]"
              onClick={() => navigate('/animals/new')}
              data-testid="new-animal-btn"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t('newAnimal')}
            </Button>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow" data-testid="stat-total-animals">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('totalAnimals')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats?.total_animals || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#E8F5E9] rounded-lg flex items-center justify-center">
                <Beef className="text-[#1E4620]" size={24} />
              </div>
            </div>
            <div className="mt-3 flex items-center text-sm">
              <CheckCircle className="text-green-500 mr-1" size={16} />
              <span className="text-green-600 font-medium">{stats?.active_animals || 0}</span>
              <span className="text-gray-500 ml-1">{t('active')}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow" data-testid="stat-today">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('todayRegistrations')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats?.today_registrations || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#FFF8E1] rounded-lg flex items-center justify-center">
                <TrendingUp className="text-[#EDBB05]" size={24} />
              </div>
            </div>
            <div className="mt-3 flex items-center text-sm text-gray-500">
              <Clock size={16} className="mr-1" />
              Aujourd&apos;hui
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow" data-testid="stat-agents">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('activeAgents')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats?.total_agents || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <UserCheck className="text-blue-600" size={24} />
              </div>
            </div>
            <div className="mt-3 flex items-center text-sm text-gray-500">
              <Users size={16} className="mr-1" />
              {stats?.total_eleveurs || 0} eleveurs
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow" data-testid="stat-movements">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('pendingMovements')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats?.pending_movements || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <Truck className="text-orange-600" size={24} />
              </div>
            </div>
            <div className="mt-3 flex items-center text-sm">
              <AlertTriangle className="text-orange-500 mr-1" size={16} />
              <span className="text-orange-600">A valider</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Animals by Status */}
        <Card className="border-0 shadow-md" data-testid="animals-by-status">
          <CardHeader className="pb-2">
            <CardTitle className="font-poppins text-lg">{t('animalsByStatus')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.animals_by_status && Object.entries(stats.animals_by_status).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={statusColors[status]}>
                      {t(status)}
                    </Badge>
                  </div>
                  <span className="font-semibold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Animals by Region */}
        <Card className="border-0 shadow-md" data-testid="animals-by-region">
          <CardHeader className="pb-2">
            <CardTitle className="font-poppins text-lg">{t('animalsByRegion')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.animals_by_region && Object.entries(stats.animals_by_region).slice(0, 6).map(([region, count]) => (
                <div key={region} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-700">{region}</span>
                  </div>
                  <span className="font-semibold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Boucles Stock */}
        <Card className="border-0 shadow-md" data-testid="boucles-stock">
          <CardHeader className="pb-2">
            <CardTitle className="font-poppins text-lg">{t('bouclesStock')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Tag size={18} className="text-gray-600" />
                  <span className="text-sm">Total</span>
                </div>
                <span className="font-bold text-xl">{stats?.boucles?.total || 0}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-xs text-gray-600">En stock</p>
                  <p className="font-bold text-lg text-green-700">{stats?.boucles?.stock || 0}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-gray-600">Utilisees</p>
                  <p className="font-bold text-lg text-blue-700">{stats?.boucles?.used || 0}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions for Different Roles */}
      {user?.role === 'eleveur' && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="font-poppins text-lg">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/animals')}
              >
                <Beef size={24} />
                <span>Mes animaux</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/declarations')}
              >
                <AlertTriangle size={24} />
                <span>Declarer perte</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/declarations')}
              >
                <Tag size={24} />
                <span>Declarer vente</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/profile')}
              >
                <Users size={24} />
                <span>Mon profil</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DashboardPage;

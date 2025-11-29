import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { animalsAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Search, Filter, Eye, Edit, MapPin, Beef } from 'lucide-react';

const REGIONS = [
  'Dakar', 'Thiès', 'Saint-Louis', 'Louga', 'Diourbel', 'Fatick', 
  'Kaolack', 'Tambacounda', 'Kolda', 'Ziguinchor', 'Sédhiou', 
  'Kédougou', 'Matam', 'Kaffrine'
];

const AnimalsListPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  const fetchAnimals = async () => {
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (regionFilter !== 'all') params.region = regionFilter;
      
      const response = await animalsAPI.getAll(params);
      setAnimals(response.data);
    } catch (error) {
      toast.error('Erreur lors du chargement des animaux');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimals();
  }, [statusFilter, regionFilter]);

  const statusColors = {
    active: 'bg-green-100 text-green-800 border-green-200',
    lost: 'bg-orange-100 text-orange-800 border-orange-200',
    stolen: 'bg-red-100 text-red-800 border-red-200',
    slaughtered: 'bg-gray-100 text-gray-800 border-gray-200',
    pending: 'bg-blue-100 text-blue-800 border-blue-200',
    sold: 'bg-purple-100 text-purple-800 border-purple-200'
  };

  const filteredAnimals = animals.filter(animal => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      animal.boucle_id?.toLowerCase().includes(searchLower) ||
      animal.race?.toLowerCase().includes(searchLower) ||
      animal.region?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="animals-list-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
            {t('animals')}
          </h1>
          <p className="text-gray-600 mt-1">{filteredAnimals.length} animaux enregistrés</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'agent') && (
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

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Rechercher par ID, race, région..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="search-input"
              />
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]" data-testid="status-filter">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">{t('active')}</SelectItem>
                  <SelectItem value="lost">{t('lost')}</SelectItem>
                  <SelectItem value="stolen">{t('stolen')}</SelectItem>
                  <SelectItem value="slaughtered">{t('slaughtered')}</SelectItem>
                  <SelectItem value="sold">{t('sold')}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger className="w-[150px]" data-testid="region-filter">
                  <SelectValue placeholder="Région" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les régions</SelectItem>
                  {REGIONS.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Animals Table */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-0">
          {filteredAnimals.length === 0 ? (
            <div className="text-center py-12">
              <Beef className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{t('noData')}</h3>
              <p className="mt-2 text-gray-600">Aucun animal ne correspond à vos critères</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">ID Boucle</TableHead>
                    <TableHead className="font-semibold">Race</TableHead>
                    <TableHead className="font-semibold">Sexe</TableHead>
                    <TableHead className="font-semibold">Âge</TableHead>
                    <TableHead className="font-semibold">Région</TableHead>
                    <TableHead className="font-semibold">Statut</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAnimals.map((animal) => (
                    <TableRow key={animal.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono font-medium text-[#1E4620]">
                        {animal.boucle_id}
                      </TableCell>
                      <TableCell>{animal.race}</TableCell>
                      <TableCell>{animal.sex === 'M' ? t('male') : t('female')}</TableCell>
                      <TableCell>{animal.age_months} mois</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-gray-400" />
                          {animal.region || '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[animal.status]}>
                          {t(animal.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/animals/${animal.id}`)}
                            data-testid={`view-animal-${animal.id}`}
                          >
                            <Eye size={18} className="text-gray-600" />
                          </Button>
                          {(user?.role === 'admin' || user?.role === 'agent') && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => navigate(`/animals/${animal.id}/edit`)}
                              data-testid={`edit-animal-${animal.id}`}
                            >
                              <Edit size={18} className="text-gray-600" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnimalsListPage;

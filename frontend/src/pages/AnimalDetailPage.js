import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { animalsAPI, usersAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Edit,
  Printer,
  MapPin,
  Calendar,
  User,
  Weight,
  Tag,
  Heart,
  Truck,
  FileText,
  Share2
} from 'lucide-react';

const AnimalDetailPage = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnimal = async () => {
      try {
        const response = await animalsAPI.getById(id);
        setAnimal(response.data);
        
        // Fetch owner info
        if (response.data.owner_id) {
          const ownerResponse = await usersAPI.getById(response.data.owner_id);
          setOwner(ownerResponse.data);
        }
      } catch (error) {
        toast.error('Erreur lors du chargement');
        navigate('/animals');
      } finally {
        setLoading(false);
      }
    };

    fetchAnimal();
  }, [id, navigate]);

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
        <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Animal non trouvé</p>
        <Button variant="link" onClick={() => navigate('/animals')}>Retour à la liste</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="animal-detail-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/animals')} data-testid="back-btn">
            <ArrowLeft className="mr-2" size={18} />
            Retour
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-poppins text-2xl font-bold text-gray-900">
                {animal.boucle_id}
              </h1>
              <Badge variant="outline" className={statusColors[animal.status]}>
                {t(animal.status)}
              </Badge>
            </div>
            <p className="text-gray-600">{animal.race} • {animal.sex === 'M' ? t('male') : t('female')}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" data-testid="print-btn">
            <Printer className="mr-2" size={18} />
            {t('print')}
          </Button>
          <Button variant="outline" data-testid="share-btn">
            <Share2 className="mr-2" size={18} />
            Partager
          </Button>
          <Button 
            className="bg-[#1E4620] hover:bg-[#163818]" 
            onClick={() => navigate(`/animals/${id}/edit`)}
            data-testid="edit-btn"
          >
            <Edit className="mr-2" size={18} />
            {t('edit')}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Identity Card */}
        <Card className="lg:col-span-1 border-0 shadow-lg overflow-hidden" data-testid="identity-card">
          <div className="bg-[#1E4620] text-white p-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#EDBB05] rounded-lg flex items-center justify-center">
                <span className="font-bold text-black">SN</span>
              </div>
              <div>
                <p className="font-semibold">Carte d'Identité</p>
                <p className="text-xs text-white/70">République du Sénégal</p>
              </div>
            </div>
          </div>
          <CardContent className="p-0">
            {/* Animal Photo */}
            <div className="aspect-video bg-gray-100 relative">
              <img
                src={animal.photos?.[0] || 'https://images.pexels.com/photos/15582922/pexels-photo-15582922.jpeg'}
                alt={animal.boucle_id}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 right-3">
                <Badge className="bg-[#1E4620] text-white">
                  {animal.boucle_id}
                </Badge>
              </div>
            </div>
            
            {/* Details */}
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Race</p>
                  <p className="font-semibold">{animal.race}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Sexe</p>
                  <p className="font-semibold">{animal.sex === 'M' ? 'Mâle' : 'Femelle'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Âge</p>
                  <p className="font-semibold">{animal.age_months} mois</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Poids</p>
                  <p className="font-semibold">{animal.weight_kg || '-'} kg</p>
                </div>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Propriétaire</p>
                <p className="font-semibold">{owner?.name || '-'}</p>
                <p className="text-sm text-gray-600">{owner?.region}</p>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Localisation</p>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin size={14} className="text-gray-400" />
                  <span className="font-medium">{animal.region || '-'}</span>
                </div>
                {animal.latitude && animal.longitude && (
                  <p className="text-xs text-gray-500 mt-1">
                    GPS: {animal.latitude?.toFixed(4)}, {animal.longitude?.toFixed(4)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Info Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="info">Informations</TabsTrigger>
              <TabsTrigger value="health">{t('healthRecords')}</TabsTrigger>
              <TabsTrigger value="movements">{t('movementHistory')}</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="info">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="font-poppins text-lg">Informations générales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Tag size={16} />
                        <span className="text-sm">ID Boucle</span>
                      </div>
                      <p className="font-mono font-semibold text-[#1E4620]">{animal.boucle_id}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Calendar size={16} />
                        <span className="text-sm">Enregistré le</span>
                      </div>
                      <p className="font-semibold">
                        {new Date(animal.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Weight size={16} />
                        <span className="text-sm">Poids estimé</span>
                      </div>
                      <p className="font-semibold">{animal.weight_kg || '-'} kg</p>
                    </div>
                  </div>

                  {animal.natural_marks && (
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-sm font-semibold text-yellow-800 mb-1">Marques naturelles</p>
                      <p className="text-yellow-700">{animal.natural_marks}</p>
                    </div>
                  )}

                  {animal.notes && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Notes</p>
                      <p className="text-gray-600">{animal.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="health">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="font-poppins text-lg flex items-center gap-2">
                    <Heart className="text-red-500" size={20} />
                    Dossier santé
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {animal.health_records?.length > 0 ? (
                    <div className="space-y-3">
                      {animal.health_records.map((record, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg border-l-4 border-green-500">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold">{record.type || 'Consultation'}</p>
                              <p className="text-sm text-gray-600">{record.description}</p>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(record.added_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Heart className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="mt-2">Aucun dossier santé enregistré</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movements">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="font-poppins text-lg flex items-center gap-2">
                    <Truck className="text-blue-500" size={20} />
                    Historique des mouvements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {animal.movements?.length > 0 ? (
                    <div className="space-y-3">
                      {animal.movements.map((movement, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Truck className="text-blue-600" size={18} />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold">
                              {movement.from} → {movement.to}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(movement.date).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Truck className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="mt-2">Aucun mouvement enregistré</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="font-poppins text-lg flex items-center gap-2">
                    <FileText className="text-gray-500" size={20} />
                    Notes et observations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">
                      {animal.notes || 'Aucune note pour cet animal.'}
                    </p>
                  </div>
                  {animal.natural_marks && (
                    <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-sm font-semibold text-yellow-800 mb-1">Marques naturelles</p>
                      <p className="text-yellow-700">{animal.natural_marks}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default AnimalDetailPage;

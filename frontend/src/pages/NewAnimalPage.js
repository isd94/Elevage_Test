import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { animalsAPI, bouclesAPI, usersAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Tag,
  MapPin,
  Camera,
  User,
  Check,
  Loader2,
  Navigation
} from 'lucide-react';

const REGIONS = [
  'Dakar', 'Thiès', 'Saint-Louis', 'Louga', 'Diourbel', 'Fatick', 
  'Kaolack', 'Tambacounda', 'Kolda', 'Ziguinchor', 'Sédhiou', 
  'Kédougou', 'Matam', 'Kaffrine'
];

const RACES = ['Gobra', 'Ndama', 'Djakoré', 'Maure', 'Peul', 'Métis'];

const NewAnimalPage = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [availableBoucles, setAvailableBoucles] = useState([]);
  const [owners, setOwners] = useState([]);
  
  const [formData, setFormData] = useState({
    boucle_id: '',
    race: '',
    sex: 'M',
    age_months: '',
    weight_kg: '',
    owner_id: '',
    region: '',
    latitude: null,
    longitude: null,
    notes: '',
    natural_marks: '',
    photos: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch available boucles for this agent
        const bouclesResponse = await bouclesAPI.getAll({ 
          status: 'stock',
          assigned_to: user?.id
        });
        setAvailableBoucles(bouclesResponse.data);

        // Fetch eleveurs
        if (user?.role === 'admin' || user?.role === 'agent') {
          const usersResponse = await usersAPI.getAll();
          setOwners(usersResponse.data.filter(u => u.role === 'eleveur'));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [user]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
          toast.success('Position GPS obtenue');
          setGettingLocation(false);
        },
        (error) => {
          toast.error('Impossible d\'obtenir la position GPS');
          setGettingLocation(false);
        },
        { enableHighAccuracy: true }
      );
    } else {
      toast.error('Géolocalisation non supportée');
      setGettingLocation(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.boucle_id) {
      toast.error('Veuillez sélectionner une boucle');
      return;
    }
    if (!formData.owner_id) {
      toast.error('Veuillez sélectionner un propriétaire');
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        ...formData,
        age_months: parseInt(formData.age_months) || 0,
        weight_kg: parseFloat(formData.weight_kg) || null
      };
      
      await animalsAPI.create(payload);
      toast.success('Animal enregistré avec succès');
      navigate('/animals');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" data-testid="new-animal-page">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/animals')} data-testid="back-btn">
          <ArrowLeft className="mr-2" size={18} />
          Retour
        </Button>
        <div>
          <h1 className="font-poppins text-2xl font-bold text-gray-900">
            {t('registerAnimal')}
          </h1>
          <p className="text-gray-600">Enregistrez un nouvel animal dans le système</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Boucle Selection */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="font-poppins text-lg flex items-center gap-2">
              <Tag className="text-[#1E4620]" size={20} />
              Boucle électronique
            </CardTitle>
            <CardDescription>Scannez ou sélectionnez la boucle à attribuer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  ID Boucle *
                </Label>
                <Select value={formData.boucle_id} onValueChange={(v) => handleChange('boucle_id', v)}>
                  <SelectTrigger className="h-14" data-testid="boucle-select">
                    <SelectValue placeholder="Sélectionner une boucle" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBoucles.map(boucle => (
                      <SelectItem key={boucle.id} value={boucle.code}>
                        {boucle.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  {availableBoucles.length} boucles disponibles
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Ou entrer manuellement
                </Label>
                <Input
                  placeholder="SN-LOT001-000001"
                  value={formData.boucle_id}
                  onChange={(e) => handleChange('boucle_id', e.target.value)}
                  className="h-14 font-mono"
                  data-testid="boucle-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Animal Info */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="font-poppins text-lg">Informations de l'animal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Race *
                </Label>
                <Select value={formData.race} onValueChange={(v) => handleChange('race', v)}>
                  <SelectTrigger className="h-12" data-testid="race-select">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {RACES.map(race => (
                      <SelectItem key={race} value={race}>{race}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Sexe *
                </Label>
                <Select value={formData.sex} onValueChange={(v) => handleChange('sex', v)}>
                  <SelectTrigger className="h-12" data-testid="sex-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">{t('male')}</SelectItem>
                    <SelectItem value="F">{t('female')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Âge (mois) *
                </Label>
                <Input
                  type="number"
                  value={formData.age_months}
                  onChange={(e) => handleChange('age_months', e.target.value)}
                  placeholder="24"
                  className="h-12"
                  required
                  data-testid="age-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Poids estimé (kg)
                </Label>
                <Input
                  type="number"
                  value={formData.weight_kg}
                  onChange={(e) => handleChange('weight_kg', e.target.value)}
                  placeholder="250"
                  className="h-12"
                  data-testid="weight-input"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Marques naturelles
                </Label>
                <Input
                  value={formData.natural_marks}
                  onChange={(e) => handleChange('natural_marks', e.target.value)}
                  placeholder="Ex: tache blanche sur le front"
                  className="h-12"
                  data-testid="marks-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Owner & Location */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="font-poppins text-lg flex items-center gap-2">
              <User className="text-[#1E4620]" size={20} />
              Propriétaire & Localisation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Propriétaire *
                </Label>
                <Select value={formData.owner_id} onValueChange={(v) => handleChange('owner_id', v)}>
                  <SelectTrigger className="h-12" data-testid="owner-select">
                    <SelectValue placeholder="Sélectionner un éleveur" />
                  </SelectTrigger>
                  <SelectContent>
                    {owners.map(owner => (
                      <SelectItem key={owner.id} value={owner.id}>
                        {owner.name} ({owner.region})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Région
                </Label>
                <Select value={formData.region} onValueChange={(v) => handleChange('region', v)}>
                  <SelectTrigger className="h-12" data-testid="region-select">
                    <SelectValue placeholder="Sélectionner une région" />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map(region => (
                      <SelectItem key={region} value={region}>{region}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* GPS */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="text-gray-600" size={18} />
                  <span className="font-medium">Position GPS</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getLocation}
                  disabled={gettingLocation}
                  data-testid="get-location-btn"
                >
                  {gettingLocation ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Navigation className="mr-2 h-4 w-4" />
                  )}
                  {t('getLocation')}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-gray-500">Latitude</Label>
                  <Input
                    value={formData.latitude || ''}
                    onChange={(e) => handleChange('latitude', parseFloat(e.target.value))}
                    placeholder="14.6928"
                    className="mt-1"
                    data-testid="latitude-input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Longitude</Label>
                  <Input
                    value={formData.longitude || ''}
                    onChange={(e) => handleChange('longitude', parseFloat(e.target.value))}
                    placeholder="-17.4467"
                    className="mt-1"
                    data-testid="longitude-input"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Photos & Notes */}
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="font-poppins text-lg flex items-center gap-2">
              <Camera className="text-[#1E4620]" size={20} />
              Photos & Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Photo Upload Placeholder */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Camera className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-gray-600">Glissez des photos ou cliquez pour télécharger</p>
              <p className="text-xs text-gray-500 mt-1">Face, profil, marques naturelles</p>
              <Button type="button" variant="outline" className="mt-4" data-testid="upload-photos-btn">
                {t('uploadPhotos')}
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Notes
              </Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Informations supplémentaires sur l'animal..."
                rows={4}
                data-testid="notes-input"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/animals')}
            data-testid="cancel-btn"
          >
            {t('cancel')}
          </Button>
          <Button
            type="submit"
            className="bg-[#1E4620] hover:bg-[#163818] min-w-[200px] h-14 text-lg"
            disabled={loading}
            data-testid="submit-btn"
          >
            {loading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Check className="mr-2 h-5 w-5" />
            )}
            {loading ? t('loading') : t('save')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewAnimalPage;

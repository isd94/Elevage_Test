import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { verifyAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Beef,
  User,
  MapPin,
  Calendar,
  Tag
} from 'lucide-react';

const VerificationPage = () => {
  const { t } = useLanguage();
  const [boucleId, setBoucleId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async () => {
    if (!boucleId.trim()) {
      toast.error('Veuillez entrer un ID de boucle');
      return;
    }
    
    setLoading(true);
    setResult(null);
    
    try {
      const response = await verifyAPI.verify(boucleId.trim());
      setResult(response.data);
    } catch (error) {
      toast.error('Erreur lors de la verification');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleVerify();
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

  return (
    <div className="max-w-2xl mx-auto space-y-6" data-testid="verification-page">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
          {t('verification')}
        </h1>
        <p className="text-gray-600 mt-2">
          Verifiez l&apos;identite et la provenance d&apos;un animal
        </p>
      </div>

      {/* Search Card */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="relative">
              <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <Input
                value={boucleId}
                onChange={(e) => setBoucleId(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Entrez ou scannez l'ID de la boucle (ex: SN-LOT001-000001)"
                className="pl-12 h-14 text-lg font-mono"
                data-testid="boucle-input"
              />
            </div>
            <Button
              onClick={handleVerify}
              disabled={loading}
              className="w-full h-14 bg-[#EDBB05] hover:bg-[#D4A804] text-black font-bold text-lg"
              data-testid="verify-btn"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin mr-2"></div>
              ) : (
                <Search className="mr-2" size={20} />
              )}
              {t('verify')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <Card className={`border-0 shadow-lg overflow-hidden ${
          result.found 
            ? result.is_compliant 
              ? 'ring-2 ring-green-500' 
              : 'ring-2 ring-orange-500'
            : 'ring-2 ring-red-500'
        }`}>
          {/* Status Header */}
          <div className={`p-4 ${
            result.found 
              ? result.is_compliant 
                ? 'bg-green-500' 
                : 'bg-orange-500'
              : 'bg-red-500'
          } text-white`}>
            <div className="flex items-center gap-3">
              {result.found ? (
                result.is_compliant ? (
                  <CheckCircle size={32} />
                ) : (
                  <AlertTriangle size={32} />
                )
              ) : (
                <XCircle size={32} />
              )}
              <div>
                <p className="font-bold text-xl">
                  {result.found 
                    ? result.is_compliant 
                      ? t('compliant') 
                      : t('nonCompliant')
                    : t('animalNotFound')}
                </p>
                <p className="text-white/80">
                  {result.found 
                    ? result.is_compliant 
                      ? 'Cet animal est en regle' 
                      : `Statut: ${t(result.animal?.status)}`
                    : 'Aucun animal enregistre avec cet ID'}
                </p>
              </div>
            </div>
          </div>

          {result.found && result.animal && (
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Animal Info */}
                <div className="space-y-4">
                  <h3 className="font-poppins font-semibold text-lg flex items-center gap-2">
                    <Beef className="text-[#1E4620]" size={20} />
                    Informations Animal
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">ID Boucle</span>
                      <span className="font-mono font-semibold">{result.animal.boucle_id}</span>
                    </div>
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Race</span>
                      <span className="font-semibold">{result.animal.race}</span>
                    </div>
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Sexe</span>
                      <span className="font-semibold">{result.animal.sex === 'M' ? 'Male' : 'Femelle'}</span>
                    </div>
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Age</span>
                      <span className="font-semibold">{result.animal.age_months} mois</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-600">Statut</span>
                      <Badge variant="outline" className={statusColors[result.animal.status]}>
                        {t(result.animal.status)}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Owner Info */}
                <div className="space-y-4">
                  <h3 className="font-poppins font-semibold text-lg flex items-center gap-2">
                    <User className="text-[#1E4620]" size={20} />
                    Proprietaire
                  </h3>
                  {result.owner ? (
                    <div className="p-4 bg-[#E8F5E9] rounded-lg border border-green-200">
                      <p className="font-semibold text-lg">{result.owner.name}</p>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p className="flex items-center gap-2">
                          <MapPin size={14} />
                          {result.owner.region || 'Non specifie'}
                        </p>
                        {result.owner.phone && (
                          <p>Tel: {result.owner.phone}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-100 rounded-lg">
                      <p className="text-gray-500">Proprietaire non disponible</p>
                    </div>
                  )}

                  <h3 className="font-poppins font-semibold text-lg flex items-center gap-2 pt-2">
                    <Calendar className="text-[#1E4620]" size={20} />
                    Enregistrement
                  </h3>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Date d&apos;enregistrement</p>
                    <p className="font-semibold">
                      {new Date(result.animal.created_at).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Warning for non-compliant */}
              {!result.is_compliant && (
                <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="text-orange-600 flex-shrink-0" size={24} />
                    <div>
                      <p className="font-semibold text-orange-800">Attention</p>
                      <p className="text-sm text-orange-700">
                        Cet animal a un statut &quot;{t(result.animal.status)}&quot;. 
                        Veuillez verifier les documents du vendeur et contacter les autorites si necessaire.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Instructions */}
      <Card className="border-0 shadow-sm bg-gray-50">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-3">Comment utiliser</h3>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs">1</span>
              <span>Scannez la boucle electronique de l&apos;animal ou entrez l&apos;ID manuellement</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs">2</span>
              <span>Cliquez sur &quot;Verifier&quot; pour consulter les informations</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs">3</span>
              <span>Verifiez que le statut est &quot;Actif&quot; et que le proprietaire correspond</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerificationPage;

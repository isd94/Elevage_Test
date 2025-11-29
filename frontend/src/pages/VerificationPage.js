import React, { useState } from &apos;react&apos;;
import { useLanguage } from &apos;@/contexts/LanguageContext&apos;;
import { verifyAPI } from &apos;@/lib/api&apos;;
import { Card, CardContent, CardHeader, CardTitle } from &apos;@/components/ui/card&apos;;
import { Button } from &apos;@/components/ui/button&apos;;
import { Input } from &apos;@/components/ui/input&apos;;
import { Badge } from &apos;@/components/ui/badge&apos;;
import { toast } from &apos;sonner&apos;;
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
} from &apos;lucide-react&apos;;

const VerificationPage = () => {
  const { t } = useLanguage();
  const [boucleId, setBoucleId] = useState(&apos;&apos;);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async () => {
    if (!boucleId.trim()) {
      toast.error(&apos;Veuillez entrer un ID de boucle&apos;);
      return;
    }
    
    setLoading(true);
    setResult(null);
    
    try {
      const response = await verifyAPI.verify(boucleId.trim());
      setResult(response.data);
    } catch (error) {
      toast.error(&apos;Erreur lors de la vérification&apos;);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === &apos;Enter&apos;) {
      handleVerify();
    }
  };

  const statusColors = {
    active: &apos;bg-green-100 text-green-800 border-green-200&apos;,
    lost: &apos;bg-orange-100 text-orange-800 border-orange-200&apos;,
    stolen: &apos;bg-red-100 text-red-800 border-red-200&apos;,
    slaughtered: &apos;bg-gray-100 text-gray-800 border-gray-200&apos;,
    pending: &apos;bg-blue-100 text-blue-800 border-blue-200&apos;,
    sold: &apos;bg-purple-100 text-purple-800 border-purple-200&apos;
  };

  return (
    <div className=&quot;max-w-2xl mx-auto space-y-6&quot; data-testid=&quot;verification-page&quot;>
      {/* Header */}
      <div className=&quot;text-center&quot;>
        <h1 className=&quot;font-poppins text-2xl md:text-3xl font-bold text-gray-900&quot;>
          {t(&apos;verification&apos;)}
        </h1>
        <p className=&quot;text-gray-600 mt-2&quot;>
          Vérifiez l&apos;identité et la provenance d&apos;un animal
        </p>
      </div>

      {/* Search Card */}
      <Card className=&quot;border-0 shadow-lg&quot;>
        <CardContent className=&quot;p-6&quot;>
          <div className=&quot;space-y-4&quot;>
            <div className=&quot;relative&quot;>
              <Tag className=&quot;absolute left-4 top-1/2 -translate-y-1/2 text-gray-400&quot; size={20} />
              <Input
                value={boucleId}
                onChange={(e) => setBoucleId(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder=&quot;Entrez ou scannez l&apos;ID de la boucle (ex: SN-LOT001-000001)&quot;
                className=&quot;pl-12 h-14 text-lg font-mono&quot;
                data-testid=&quot;boucle-input&quot;
              />
            </div>
            <Button
              onClick={handleVerify}
              disabled={loading}
              className=&quot;w-full h-14 bg-[#EDBB05] hover:bg-[#D4A804] text-black font-bold text-lg&quot;
              data-testid=&quot;verify-btn&quot;
            >
              {loading ? (
                <div className=&quot;w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin mr-2&quot;></div>
              ) : (
                <Search className=&quot;mr-2&quot; size={20} />
              )}
              {t(&apos;verify&apos;)}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <Card className={`border-0 shadow-lg overflow-hidden ${
          result.found 
            ? result.is_compliant 
              ? &apos;ring-2 ring-green-500&apos; 
              : &apos;ring-2 ring-orange-500&apos;
            : &apos;ring-2 ring-red-500&apos;
        }`}>
          {/* Status Header */}
          <div className={`p-4 ${
            result.found 
              ? result.is_compliant 
                ? &apos;bg-green-500&apos; 
                : &apos;bg-orange-500&apos;
              : &apos;bg-red-500&apos;
          } text-white`}>
            <div className=&quot;flex items-center gap-3&quot;>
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
                <p className=&quot;font-bold text-xl&quot;>
                  {result.found 
                    ? result.is_compliant 
                      ? t(&apos;compliant&apos;) 
                      : t(&apos;nonCompliant&apos;)
                    : t(&apos;animalNotFound&apos;)}
                </p>
                <p className=&quot;text-white/80&quot;>
                  {result.found 
                    ? result.is_compliant 
                      ? &apos;Cet animal est en règle&apos; 
                      : `Statut: ${t(result.animal?.status)}`
                    : &apos;Aucun animal enregistré avec cet ID&apos;}
                </p>
              </div>
            </div>
          </div>

          {result.found && result.animal && (
            <CardContent className=&quot;p-6&quot;>
              <div className=&quot;grid grid-cols-1 md:grid-cols-2 gap-6&quot;>
                {/* Animal Info */}
                <div className=&quot;space-y-4&quot;>
                  <h3 className=&quot;font-poppins font-semibold text-lg flex items-center gap-2&quot;>
                    <Beef className=&quot;text-[#1E4620]&quot; size={20} />
                    Informations Animal
                  </h3>
                  <div className=&quot;space-y-3&quot;>
                    <div className=&quot;flex justify-between p-3 bg-gray-50 rounded-lg&quot;>
                      <span className=&quot;text-gray-600&quot;>ID Boucle</span>
                      <span className=&quot;font-mono font-semibold&quot;>{result.animal.boucle_id}</span>
                    </div>
                    <div className=&quot;flex justify-between p-3 bg-gray-50 rounded-lg&quot;>
                      <span className=&quot;text-gray-600&quot;>Race</span>
                      <span className=&quot;font-semibold&quot;>{result.animal.race}</span>
                    </div>
                    <div className=&quot;flex justify-between p-3 bg-gray-50 rounded-lg&quot;>
                      <span className=&quot;text-gray-600&quot;>Sexe</span>
                      <span className=&quot;font-semibold&quot;>{result.animal.sex === &apos;M&apos; ? &apos;Mâle&apos; : &apos;Femelle&apos;}</span>
                    </div>
                    <div className=&quot;flex justify-between p-3 bg-gray-50 rounded-lg&quot;>
                      <span className=&quot;text-gray-600&quot;>Âge</span>
                      <span className=&quot;font-semibold&quot;>{result.animal.age_months} mois</span>
                    </div>
                    <div className=&quot;flex justify-between items-center p-3 bg-gray-50 rounded-lg&quot;>
                      <span className=&quot;text-gray-600&quot;>Statut</span>
                      <Badge variant=&quot;outline&quot; className={statusColors[result.animal.status]}>
                        {t(result.animal.status)}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Owner Info */}
                <div className=&quot;space-y-4&quot;>
                  <h3 className=&quot;font-poppins font-semibold text-lg flex items-center gap-2&quot;>
                    <User className=&quot;text-[#1E4620]&quot; size={20} />
                    Propriétaire
                  </h3>
                  {result.owner ? (
                    <div className=&quot;p-4 bg-[#E8F5E9] rounded-lg border border-green-200&quot;>
                      <p className=&quot;font-semibold text-lg&quot;>{result.owner.name}</p>
                      <div className=&quot;mt-2 space-y-1 text-sm text-gray-600&quot;>
                        <p className=&quot;flex items-center gap-2&quot;>
                          <MapPin size={14} />
                          {result.owner.region || &apos;Non spécifié&apos;}
                        </p>
                        {result.owner.phone && (
                          <p>Tél: {result.owner.phone}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className=&quot;p-4 bg-gray-100 rounded-lg&quot;>
                      <p className=&quot;text-gray-500&quot;>Propriétaire non disponible</p>
                    </div>
                  )}

                  <h3 className=&quot;font-poppins font-semibold text-lg flex items-center gap-2 pt-2&quot;>
                    <Calendar className=&quot;text-[#1E4620]&quot; size={20} />
                    Enregistrement
                  </h3>
                  <div className=&quot;p-3 bg-gray-50 rounded-lg&quot;>
                    <p className=&quot;text-sm text-gray-600&quot;>Date d&apos;enregistrement</p>
                    <p className=&quot;font-semibold&quot;>
                      {new Date(result.animal.created_at).toLocaleDateString(&apos;fr-FR&apos;, {
                        day: &apos;numeric&apos;,
                        month: &apos;long&apos;,
                        year: &apos;numeric&apos;
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Warning for non-compliant */}
              {!result.is_compliant && (
                <div className=&quot;mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg&quot;>
                  <div className=&quot;flex items-start gap-3&quot;>
                    <AlertTriangle className=&quot;text-orange-600 flex-shrink-0&quot; size={24} />
                    <div>
                      <p className=&quot;font-semibold text-orange-800&quot;>Attention</p>
                      <p className=&quot;text-sm text-orange-700&quot;>
                        Cet animal a un statut &quot;{t(result.animal.status)}&quot;. 
                        Veuillez vérifier les documents du vendeur et contacter les autorités si nécessaire.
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
      <Card className=&quot;border-0 shadow-sm bg-gray-50&quot;>
        <CardContent className=&quot;p-6&quot;>
          <h3 className=&quot;font-semibold mb-3&quot;>Comment utiliser</h3>
          <ol className=&quot;space-y-2 text-sm text-gray-600&quot;>
            <li className=&quot;flex items-start gap-2&quot;>
              <span className=&quot;w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs&quot;>1</span>
              <span>Scannez la boucle électronique de l&apos;animal ou entrez l&apos;ID manuellement</span>
            </li>
            <li className=&quot;flex items-start gap-2&quot;>
              <span className=&quot;w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs&quot;>2</span>
              <span>Cliquez sur &quot;Vérifier&quot; pour consulter les informations</span>
            </li>
            <li className=&quot;flex items-start gap-2&quot;>
              <span className=&quot;w-6 h-6 bg-[#1E4620] text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs&quot;>3</span>
              <span>Vérifiez que le statut est &quot;Actif&quot; et que le propriétaire correspond</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerificationPage;

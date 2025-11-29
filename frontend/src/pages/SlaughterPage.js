import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { slaughterAPI, verifyAPI } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Scissors,
  Search,
  CheckCircle,
  XCircle,
  FileText,
  Award,
  Printer
} from 'lucide-react';

const SlaughterPage = () => {
  const { t } = useLanguage();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boucleId, setBoucleId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifiedAnimal, setVerifiedAnimal] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [declaring, setDeclaring] = useState(false);

  const fetchCertificates = async () => {
    try {
      const response = await slaughterAPI.getCertificates();
      setCertificates(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleVerify = async () => {
    if (!boucleId.trim()) {
      toast.error('Veuillez entrer un ID de boucle');
      return;
    }
    
    setVerifying(true);
    try {
      const response = await verifyAPI.verify(boucleId.trim());
      if (response.data.found && response.data.animal) {
        setVerifiedAnimal(response.data);
        setDialogOpen(true);
      } else {
        toast.error('Animal non trouve');
      }
    } catch (error) {
      toast.error('Erreur lors de la verification');
    } finally {
      setVerifying(false);
    }
  };

  const handleDeclareSlaughter = async () => {
    if (!verifiedAnimal?.animal?.id) return;
    
    setDeclaring(true);
    try {
      await slaughterAPI.declare({
        animal_id: verifiedAnimal.animal.id,
        notes: notes
      });
      toast.success('Abattage declare, certificat genere');
      setDialogOpen(false);
      setVerifiedAnimal(null);
      setBoucleId('');
      setNotes('');
      fetchCertificates();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    } finally {
      setDeclaring(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#1E4620] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="slaughter-page">
      {/* Header */}
      <div>
        <h1 className="font-poppins text-2xl md:text-3xl font-bold text-gray-900">
          {t('slaughter')}
        </h1>
        <p className="text-gray-600 mt-1">Gestion des abattages et certificats</p>
      </div>

      {/* Verification Card */}
      <Card className="border-0 shadow-lg bg-[#1E4620] text-white">
        <CardContent className="p-6">
          <h2 className="font-poppins font-semibold text-xl mb-4 flex items-center gap-2">
            <Scissors size={24} />
            Declarer un abattage
          </h2>
          <div className="flex gap-4">
            <Input
              value={boucleId}
              onChange={(e) => setBoucleId(e.target.value)}
              placeholder="Entrez l'ID de la boucle"
              className="flex-1 h-14 text-lg font-mono bg-white text-black"
              data-testid="boucle-input"
            />
            <Button
              onClick={handleVerify}
              disabled={verifying}
              className="h-14 px-8 bg-[#EDBB05] hover:bg-[#D4A804] text-black font-bold"
              data-testid="verify-btn"
            >
              {verifying ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Search className="mr-2" size={20} />
              )}
              Verifier
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Confirmer l&apos;abattage</DialogTitle>
          </DialogHeader>
          
          {verifiedAnimal && (
            <div className="space-y-4">
              {/* Status */}
              <div className={`p-4 rounded-lg flex items-center gap-3 ${
                verifiedAnimal.is_compliant ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'
              }`}>
                {verifiedAnimal.is_compliant ? (
                  <CheckCircle className="text-green-600" size={24} />
                ) : (
                  <XCircle className="text-orange-600" size={24} />
                )}
                <div>
                  <p className={`font-semibold ${
                    verifiedAnimal.is_compliant ? 'text-green-800' : 'text-orange-800'
                  }`}>
                    {verifiedAnimal.is_compliant ? 'Animal conforme' : 'Attention: Statut non conforme'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Statut actuel: {t(verifiedAnimal.animal?.status)}
                  </p>
                </div>
              </div>

              {/* Animal Info */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">ID Boucle</p>
                  <p className="font-mono font-semibold">{verifiedAnimal.animal?.boucle_id}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Race</p>
                  <p className="font-semibold">{verifiedAnimal.animal?.race}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Proprietaire</p>
                  <p className="font-semibold">{verifiedAnimal.owner?.name || '-'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Region</p>
                  <p className="font-semibold">{verifiedAnimal.animal?.region || '-'}</p>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label>Notes (optionnel)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observations, conditions sanitaires..."
                  rows={3}
                  data-testid="notes-input"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1"
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleDeclareSlaughter}
                  disabled={declaring}
                  className="flex-1 bg-[#1E4620] hover:bg-[#163818]"
                  data-testid="confirm-slaughter-btn"
                >
                  {declaring ? 'Traitement...' : 'Confirmer l&apos;abattage'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Certificates Table */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="font-poppins text-lg flex items-center gap-2">
            <Award className="text-[#EDBB05]" size={20} />
            Certificats d&apos;abattage
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {certificates.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{t('noData')}</h3>
              <p className="mt-2 text-gray-500">Aucun certificat genere</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">N° Certificat</TableHead>
                    <TableHead className="font-semibold">ID Boucle</TableHead>
                    <TableHead className="font-semibold">Race</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {certificates.map((cert) => (
                    <TableRow key={cert.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono text-sm">
                        {cert.id.slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell className="font-mono font-medium text-[#1E4620]">
                        {cert.boucle_id}
                      </TableCell>
                      <TableCell>{cert.animal_info?.race || '-'}</TableCell>
                      <TableCell>
                        {new Date(cert.created_at).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" data-testid={`print-cert-${cert.id}`}>
                          <Printer size={16} className="mr-1" />
                          Imprimer
                        </Button>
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

export default SlaughterPage;

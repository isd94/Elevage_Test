import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { User, Mail, Lock, Phone, MapPin, Globe } from 'lucide-react';

const REGIONS = [
  'Dakar', 'Thies', 'Saint-Louis', 'Louga', 'Diourbel', 'Fatick', 
  'Kaolack', 'Tambacounda', 'Kolda', 'Ziguinchor', 'Sedhiou', 
  'Kedougou', 'Matam', 'Kaffrine'
];

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    region: '',
    role: 'eleveur'
  });
  const [loading, setLoading] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    setLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        region: formData.region,
        role: formData.role
      });
      toast.success(t('success'));
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Hero Image */}
      <div 
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{ 
          backgroundImage: 'url(https://images.pexels.com/photos/4483942/pexels-photo-4483942.jpeg)' 
        }}
      >
        <div className="absolute inset-0 bg-[#1E4620]/80"></div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <h1 className="font-poppins text-4xl font-bold mb-4">
            Rejoignez le reseau
          </h1>
          <p className="text-xl text-white/90 mb-8">
            Creez votre compte pour gerer l&apos;identification de votre betail
          </p>
          <ul className="space-y-3 text-white/80">
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-[#EDBB05] rounded-full flex items-center justify-center text-black text-sm">✓</div>
              Suivi en temps reel de vos animaux
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-[#EDBB05] rounded-full flex items-center justify-center text-black text-sm">✓</div>
              Carte d&apos;identite numerique
            </li>
            <li className="flex items-center gap-2">
              <div className="w-6 h-6 bg-[#EDBB05] rounded-full flex items-center justify-center text-black text-sm">✓</div>
              Declarations simplifiees
            </li>
          </ul>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          {/* Language Toggle */}
          <div className="flex justify-end mb-4">
            <Button
              variant="ghost"
              onClick={toggleLanguage}
              className="flex items-center gap-2"
              data-testid="language-toggle"
            >
              <Globe size={18} />
              {language === 'fr' ? 'English' : 'Francais'}
            </Button>
          </div>

          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-2">
              <CardTitle className="font-poppins text-2xl text-gray-900">
                {t('register')}
              </CardTitle>
              <CardDescription className="text-gray-600">
                Creez votre compte eleveur
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Google Register */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 text-base font-medium border-2"
                onClick={loginWithGoogle}
                data-testid="google-register-btn"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Inscription avec Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">ou</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('name')}
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Votre nom complet"
                      className="pl-10 h-12 bg-gray-50"
                      required
                      data-testid="name-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('email')}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="votre@email.com"
                      className="pl-10 h-12 bg-gray-50"
                      required
                      data-testid="email-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('phone')}
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+221 77 xxx xx xx"
                      className="pl-10 h-12 bg-gray-50"
                      data-testid="phone-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('region')}
                  </Label>
                  <Select value={formData.region} onValueChange={(v) => handleChange('region', v)}>
                    <SelectTrigger className="h-12 bg-gray-50" data-testid="region-select">
                      <MapPin className="mr-2 text-gray-400" size={18} />
                      <SelectValue placeholder={t('selectRegion')} />
                    </SelectTrigger>
                    <SelectContent>
                      {REGIONS.map(region => (
                        <SelectItem key={region} value={region}>{region}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('password')}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      placeholder="********"
                      className="pl-10 h-12 bg-gray-50"
                      required
                      data-testid="password-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('confirmPassword')}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      placeholder="********"
                      className="pl-10 h-12 bg-gray-50"
                      required
                      data-testid="confirm-password-input"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-[#1E4620] hover:bg-[#163818] text-white font-semibold text-base"
                  disabled={loading}
                  data-testid="register-btn"
                >
                  {loading ? t('loading') : t('register')}
                </Button>
              </form>

              <p className="text-center text-sm text-gray-600">
                Deja un compte ?{' '}
                <Link 
                  to="/login" 
                  className="text-[#1E4620] font-semibold hover:underline"
                  data-testid="login-link"
                >
                  {t('login')}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

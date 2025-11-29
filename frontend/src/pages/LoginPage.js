import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, Mail, Lock, Globe } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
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
          backgroundImage: 'url(https://images.pexels.com/photos/8905696/pexels-photo-8905696.jpeg)' 
        }}
      >
        <div className="absolute inset-0 bg-[#1E4620]/80"></div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <h1 className="font-poppins text-4xl font-bold mb-4">
            Identification du Betail
          </h1>
          <p className="text-xl text-white/90 mb-8">
            Systeme National de Tracabilite Animale du Senegal
          </p>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#EDBB05] rounded-lg flex items-center justify-center">
              <span className="font-bold text-black text-xl">SN</span>
            </div>
            <div>
              <p className="font-semibold">DIREL</p>
              <p className="text-sm text-white/70">Ministere de l&apos;Elevage</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Language Toggle */}
          <div className="flex justify-end mb-6">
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

          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 bg-[#1E4620] rounded-lg flex items-center justify-center">
              <span className="font-bold text-white text-xl">SN</span>
            </div>
            <div>
              <p className="font-poppins font-bold text-[#1E4620]">DIREL</p>
              <p className="text-xs text-gray-600">Identification Betail</p>
            </div>
          </div>

          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-2">
              <CardTitle className="font-poppins text-2xl text-gray-900">
                {t('welcome')}
              </CardTitle>
              <CardDescription className="text-gray-600">
                {t('welcomeMessage')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Google Login */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 text-base font-medium border-2"
                onClick={loginWithGoogle}
                data-testid="google-login-btn"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {t('loginWithGoogle')}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">ou</span>
                </div>
              </div>

              {/* Email/Password Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('email')}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com"
                      className="pl-10 h-12 bg-gray-50 border-gray-300 focus:border-[#1E4620] focus:ring-[#1E4620]"
                      required
                      data-testid="email-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    {t('password')}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="********"
                      className="pl-10 pr-10 h-12 bg-gray-50 border-gray-300 focus:border-[#1E4620] focus:ring-[#1E4620]"
                      required
                      data-testid="password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link 
                    to="/forgot-password" 
                    className="text-sm text-[#1E4620] hover:underline"
                    data-testid="forgot-password-link"
                  >
                    {t('forgotPassword')}
                  </Link>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-[#1E4620] hover:bg-[#163818] text-white font-semibold text-base"
                  disabled={loading}
                  data-testid="login-btn"
                >
                  {loading ? t('loading') : t('login')}
                </Button>
              </form>

              <p className="text-center text-sm text-gray-600">
                Pas de compte ?{' '}
                <Link 
                  to="/register" 
                  className="text-[#1E4620] font-semibold hover:underline"
                  data-testid="register-link"
                >
                  {t('register')}
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm font-semibold text-blue-800 mb-2">Identifiants de demo:</p>
            <p className="text-xs text-blue-700">Admin: admin@direl.sn / password123</p>
            <p className="text-xs text-blue-700">Agent: agent1@direl.sn / password123</p>
            <p className="text-xs text-blue-700">Eleveur: eleveur1@email.sn / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

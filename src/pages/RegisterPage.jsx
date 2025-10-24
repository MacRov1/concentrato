import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Brain, Mail, Lock, User, AlertCircle, CheckCircle2, Shield, Eye, EyeOff } from 'lucide-react';

//-----------------------------------------------------------------------------------
//Página de registro de usuarios
const RegisterPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  //-----------------------------------------------------------------------------------
  //Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showEmailWarning, setShowEmailWarning] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: '' });
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaQuestion, setCaptchaQuestion] = useState({ num1: 0, num2: 0, answer: '' });

  //Estados para mostrar/ocultar contraseñas
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  //-----------------------------------------------------------------------------------
  //Genera una pregunta simple de suma para el captcha
  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1; // número aleatorio 1-10
    const num2 = Math.floor(Math.random() * 10) + 1; // número aleatorio 1-10
    setCaptchaQuestion({ num1, num2, answer: '' }); // resetea respuesta
    setCaptchaVerified(false); // resetea verificación
  };

  //-----------------------------------------------------------------------------------
  //Genera el captcha al cargar la página
  useEffect(() => {
    generateCaptcha();
  }, []);

  //-----------------------------------------------------------------------------------
  //Verifica la fuerza de la contraseña
  const checkPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score, label: 'Débil', color: 'bg-red-500' };
    if (score === 2 || score === 3) return { score, label: 'Media', color: 'bg-orange-500' };
    return { score, label: 'Fuerte', color: 'bg-green-500' };
  };

  //-----------------------------------------------------------------------------------
  //Maneja los cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'email' && value.includes('@')) {
      setShowEmailWarning(!value.endsWith('@estudiantes.utec.edu.uy'));
    }

    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  //-----------------------------------------------------------------------------------
  //Maneja los cambios en el captcha
  const handleCaptchaChange = (e) => {
    const value = e.target.value;
    setCaptchaQuestion(prev => ({ ...prev, answer: value }));
    setCaptchaVerified(parseInt(value) === captchaQuestion.num1 + captchaQuestion.num2);
  };

  //-----------------------------------------------------------------------------------
  //Valida la contraseña según los criterios establecidos
  const validatePassword = (password) => {
    if (password.length < 10) return 'La contraseña debe tener al menos 10 caracteres';
    if (!/[A-Z]/.test(password)) return 'Debe contener al menos una mayúscula';
    if (!/[0-9]/.test(password)) return 'Debe contener al menos un número';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Debe contener al menos un carácter especial';
    return null;
  };

  //-----------------------------------------------------------------------------------
  //Envía el formulario de registro al backend y maneja la respuesta
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.includes('@')) {
      toast({
        title: 'Error',
        description: 'Por favor ingresa un correo electrónico válido',
        variant: 'destructive'
      });
      return;
    }

    //Valida la contraseña
    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      toast({
        title: 'Contraseña inválida',
        description: passwordError,
        variant: 'destructive'
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Las contraseñas no coinciden',
        variant: 'destructive'
      });
      return;
    }

    if (!captchaVerified) {
      toast({
        title: 'Verificación requerida',
        description: 'Por favor completa la verificación anti-bot',
        variant: 'destructive'
      });
      generateCaptcha(); 
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.name,
          email: formData.email,
          contraseña: formData.password,
          edad: 20
        }),
      });

      const data = await response.json();

      if (response.ok) {
        login({ id: data.user._id, name: data.user.nombre, email: data.user.email });
        toast({
          title: "¡Cuenta creada! 🎉",
          description: `Bienvenido a ConcenTrato, ${data.user.nombre}`
        });
        navigate("/dashboard");
      } else {
        toast({
          title: "Error al registrarse",
          description: data.message || "No se pudo crear la cuenta",
          variant: "destructive"
        });
        generateCaptcha(); 
      }
    } catch (error) {
      toast({
        title: "Error del servidor",
        description: error.message,
        variant: "destructive"
      });
      generateCaptcha(); 
    }
  };

  //-----------------------------------------------------------------------------------
  return (
    <>
      <Helmet>
        <title>Registro - ConcenTrato</title>
        <meta name="description" content="Crea tu cuenta en ConcenTrato y comienza a mejorar tu concentración con pactos grupales." />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center p-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="glass-effect rounded-2xl p-8 shadow-2xl">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <Link to="/" className="flex items-center gap-2">
                <img src="/logo.png" alt="Logo ConcenTrato" className="w-12 h-12 object-contain rounded-xl" />
                <span className="text-2xl font-bold">
                  <span className="text-black">Concen</span>
                  <span className="bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">Trato</span>
                </span>
              </Link>
            </div>

            <h1 className="text-3xl font-bold text-center mb-2">Crear cuenta</h1>
            <p className="text-gray-600 text-center mb-8">Únete y comienza tu viaje hacia mejor concentración</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Nombre */}
              <div className="space-y-2">
                <Label htmlFor="name">Nombre completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Juan Pérez"
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tu@estudiantes.utec.edu.uy"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
                {showEmailWarning && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800">
                      Estás usando un correo personal. Se recomienda utilizar tu correo institucional (@estudiantes.utec.edu.uy)
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 pr-10"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="text-xs text-gray-600">Debe tener al menos 10 caracteres, una mayúscula, un número y un símbolo especial</p>
                {formData.password && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(passwordStrength.score / 4) * 100}%` }} className={`h-full ${passwordStrength.color}`} />
                      </div>
                      <span className="text-sm font-medium">{passwordStrength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Repetir contraseña */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Repetir contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10 pr-10"
                    required
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700">
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Captcha */}
              <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#00AEEF]" />
                  <Label className="font-semibold">Verificación anti-bot</Label>
                </div>
                <p className="text-sm text-gray-600">¿Cuánto es {captchaQuestion.num1} + {captchaQuestion.num2}?</p>
                <div className="flex items-center gap-3">
                  <Input type="number" placeholder="Respuesta" value={captchaQuestion.answer} onChange={handleCaptchaChange} className="flex-1" />
                  {captchaVerified && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-1 text-green-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Verificado ✅</span>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Botón enviar */}
              <Button type="submit" className="w-full utec-gradient hover:opacity-90 transition-opacity" size="lg">Crear cuenta</Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                ¿Ya tienes cuenta?{' '}
                <Link to="/login" className="text-[#00AEEF] hover:underline font-semibold">Inicia sesión</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterPage;

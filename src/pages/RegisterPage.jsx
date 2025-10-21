import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Brain, Mail, Lock, User, AlertCircle, CheckCircle2, Shield } from 'lucide-react';

//-----------------------------------------------------------------------------------
//Página de registro de usuarios
const RegisterPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showEmailWarning, setShowEmailWarning] = useState(false); // Advertencia si no es correo institucional
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: '' }); // Fortaleza de la contraseña
  const [captchaVerified, setCaptchaVerified] = useState(false); // Estado de verificación del captcha
  const [captchaQuestion, setCaptchaQuestion] = useState({ num1: 0, num2: 0, answer: '' }); // Guarda la pregunta del captcha y la respuesta del usuario

//-----------------------------------------------------------------------------------
//Efecto para inicializar usuarios por defecto y generar captcha al cargar la página
  useEffect(() => {
    const users = localStorage.getItem('concentrato_users');
    if (!users) {
      const defaultUsers = [
        { id: '1', name: 'Juan', email: 'juan@gmail.com', password: '123456789Aa@' },
        { id: '2', name: 'Alan', email: 'alan@gmail.com', password: '123456789Aa@' }
      ];
      localStorage.setItem('concentrato_users', JSON.stringify(defaultUsers));
    }

    generateCaptcha();
  }, []);

//-----------------------------------------------------------------------------------
//Generador de captcha simple
  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    setCaptchaQuestion({ num1, num2, answer: '' });
  };
//----------------------------------------------------------------------------------

//----------------------------------------------------------------------------------
//Función para chequear la fortaleza de la contraseña
  const checkPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 10) score++; // Longitud mínima de 10 caracteres
    if (/[A-Z]/.test(password)) score++; // Al menos una mayúscula
    if (/[0-9]/.test(password)) score++; // Al menos un número
    if (/[^A-Za-z0-9]/.test(password)) score++; // Al menos un carácter especial

    if (score <= 1) return { score, label: 'Débil', color: 'bg-red-500' }; //Si la contraseña tiene 1 o menos requisitos, es débil
    if (score === 2 || score === 3) return { score, label: 'Media', color: 'bg-orange-500' }; //Si tiene 2 o 3, es media
    return { score, label: 'Fuerte', color: 'bg-green-500' }; //Si tiene los 4, es fuerte
  };

  //-----------------------------------------------------------------------------------
  //Lo que hace es verficar el correo electrónico 
  //y la fortaleza de la contraseña a medida que el usuario escribe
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

  //-----------------------------------------------------------------------------------
  //Toma el numero, lo guarda en el captcha y verifica si es correcto
  const handleCaptchaChange = (e) => {
    const value = e.target.value;
    setCaptchaQuestion(prev => ({ ...prev, answer: value }));
    setCaptchaVerified(parseInt(value) === captchaQuestion.num1 + captchaQuestion.num2);
  };

  //-----------------------------------------------------------------------------------
  //Función para validar la contraseña según los criterios establecidos
  const validatePassword = (password) => {
    if (password.length < 10) return 'La contraseña debe tener al menos 10 caracteres';
    if (!/[A-Z]/.test(password)) return 'Debe contener al menos una mayúscula';
    if (!/[0-9]/.test(password)) return 'Debe contener al menos un número';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Debe contener al menos un carácter especial';
    return null;
  };
  //-----------------------------------------------------------------------------------

  //-----------------------------------------------------------------------------------
  //Verifica que el correo tenga @ y que las contraseñas coincidan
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
    //-----------------------------------------------------------------------------------

    //-----------------------------------------------------------------------------------
    //Verifica si el usuario hizo la suma correctamente
    if (!captchaVerified) {
      toast({
        title: 'Verificación requerida',
        description: 'Por favor completa la verificación anti-bot',
        variant: 'destructive'
      });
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
      }
    } catch (error) {
      toast({
        title: "Error del servidor",
        description: error.message,
        variant: "destructive"
      });
    }
  };


  return (
    <>
      <Helmet>
        <title>Registro - ConcenTrato</title>
        <meta name="description" content="Crea tu cuenta en ConcenTrato y comienza a mejorar tu concentración con pactos grupales." />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center p-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="glass-effect rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-12 h-12 utec-gradient rounded-xl flex items-center justify-center">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">
                  ConcenTrato
                </span>
              </Link>
            </div>

            <h1 className="text-3xl font-bold text-center mb-2">Crear cuenta</h1>
            <p className="text-gray-600 text-center mb-8">
              Únete y comienza tu viaje hacia mejor concentración
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg"
                  >
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800">
                      Estás usando un correo personal. Se recomienda utilizar tu correo institucional (@estudiantes.utec.edu.uy)
                    </p>
                  </motion.div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
                <p className="text-xs text-gray-600">
                  Debe tener al menos 10 caracteres, una mayúscula, un número y un símbolo especial
                </p>
                {formData.password && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                          className={`h-full ${passwordStrength.color}`}
                        />
                      </div>
                      <span className="text-sm font-medium">{passwordStrength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Repetir contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#00AEEF]" />
                  <Label className="font-semibold">Verificación anti-bot</Label>
                </div>
                <p className="text-sm text-gray-600">
                  ¿Cuánto es {captchaQuestion.num1} + {captchaQuestion.num2}?
                </p>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    placeholder="Respuesta"
                    value={captchaQuestion.answer}
                    onChange={handleCaptchaChange}
                    className="flex-1"
                  />
                  {captchaVerified && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex items-center gap-1 text-green-600"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Verificado ✅</span>
                    </motion.div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full utec-gradient hover:opacity-90 transition-opacity"
                size="lg"
              >
                Crear cuenta
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                ¿Ya tienes cuenta?{' '}
                <Link
                  to="/login"
                  className="text-[#00AEEF] hover:underline font-semibold"
                >
                  Inicia sesión
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterPage;
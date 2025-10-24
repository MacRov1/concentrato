import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react'; // Se agregan Eye y EyeOff para mostrar/ocultar contraseña

//--------------------------------------------------------------------------------
// Inicio de sesión
const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  // Estado del formulario
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Estado para mostrar advertencia si no se usa correo institucional
  const [showWarning, setShowWarning] = useState(false);

  // Nuevo estado para mostrar/ocultar contraseña
  const [showPassword, setShowPassword] = useState(false);

  //--------------------------------------------------------------------------------
  // Maneja cambios en los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Si es email, verifica si termina con @estudiantes.utec.edu.uy
    if (name === 'email' && value.includes('@')) {
      setShowWarning(!value.endsWith('@estudiantes.utec.edu.uy'));
    }
  };

  //--------------------------------------------------------------------------------
  // Envía el formulario al backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validación básica del correo
    if (!formData.email.includes('@')) {
      toast({
        title: 'Error',
        description: 'Por favor ingresa un correo electrónico válido',
        variant: 'destructive'
      });
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          contraseña: formData.password
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Login exitoso
        login({ id: data.user._id, name: data.user.nombre, email: data.user.email });
        toast({
          title: "¡Bienvenido!",
          description: `Hola ${data.user.nombre}, es genial verte de nuevo`
        });
        navigate("/dashboard");
      } else {
        // Error de autenticación
        toast({
          title: "Error de autenticación",
          description: data.message || "Correo o contraseña incorrectos",
          variant: "destructive"
        });
      }
    } catch (error) {
      // Error de servidor
      toast({
        title: "Error del servidor",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  //--------------------------------------------------------------------------------
  // Renderizado de la página
  return (
    <>
      <Helmet>
        <title>Iniciar sesión - ConcenTrato</title>
        <meta
          name="description"
          content="Inicia sesión en ConcenTrato para acceder a tus pactos grupales y mejorar tu concentración."
        />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="glass-effect rounded-2xl p-8 shadow-2xl">
            {/* Logo y nombre */}
            <div className="flex justify-center mb-6">
              <Link to="/" className="flex items-center gap-2">
                <img
                  src="/logo.png"
                  alt="Logo ConcenTrato"
                  className="w-12 h-12 rounded-xl object-contain"
                />
                <span className="text-2xl font-bold">
                  <span className="text-black">Concen</span>
                  <span className="text-[#00AEEF]">Trato</span>
                </span>
              </Link>
            </div>

            {/* Título y subtítulo */}
            <h1 className="text-3xl font-bold text-center mb-2">Iniciar sesión</h1>
            <p className="text-gray-600 text-center mb-8">
              Bienvenido/a Nuevamente, ¡Sigamos concentrados!
            </p>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Campo email */}
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tu@correo.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
                {showWarning && (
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

              {/* Campo contraseña con ver/ocultar */}
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"} // mostrar u ocultar
                    placeholder="••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Botón de enviar */}
              <Button
                type="submit"
                className="w-full utec-gradient hover:opacity-90 transition-opacity"
                size="lg"
              >
                Iniciar sesión
              </Button>
            </form>

            {/* Link a registro */}
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                ¿No tienes cuenta?{' '}
                <Link
                  to="/register"
                  className="text-[#00AEEF] hover:underline font-semibold"
                >
                  Regístrate aquí
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginPage;

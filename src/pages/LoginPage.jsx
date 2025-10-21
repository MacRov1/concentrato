import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Brain, Mail, Lock, AlertCircle } from 'lucide-react';

//--------------------------------------------------------------------------------
//Inicio de sesión
const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showWarning, setShowWarning] = useState(false);

//--------------------------------------------------------------------------------
//Verifica que el correo tengo @estudiantes.utec.edu.uy, muestra advertencia si no es así y tambien si contiene @.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'email' && value.includes('@')) {
      setShowWarning(!value.endsWith('@estudiantes.utec.edu.uy'));
    }
  };
//--------------------------------------------------------------------------------

//--------------------------------------------------------------------------------
//Verifica que el correo tenga @ y que las contraseñas coincidan
//Envía el formulario de inicio de sesión al backend y maneja la respuesta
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
        login({ id: data.user._id, name: data.user.nombre, email: data.user.email });
        toast({
          title: "¡Bienvenido!",
          description: `Hola ${data.user.nombre}, es genial verte de nuevo 🎉`
        });
        navigate("/dashboard");
      } else {
        toast({
          title: "Error de autenticación",
          description: data.message || "Correo o contraseña incorrectos",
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
        <title>Iniciar sesión - ConcenTrato</title>
        <meta name="description" content="Inicia sesión en ConcenTrato para acceder a tus pactos grupales y mejorar tu concentración." />
      </Helmet>

      <div className="min-h-screen flex items-center justify-center p-4">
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

            <h1 className="text-3xl font-bold text-center mb-2">Iniciar sesión</h1>
            <p className="text-gray-600 text-center mb-8">
              Bienvenido de vuelta, ¡sigamos concentrados!
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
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
              </div>

              <Button
                type="submit"
                className="w-full utec-gradient hover:opacity-90 transition-opacity"
                size="lg"
              >
                Iniciar sesión
              </Button>
            </form>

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

            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800 font-semibold mb-2">Usuarios de prueba:</p>
              <div className="space-y-1 text-sm text-blue-700">
                <p>📧 juan@gmail.com - 🔑 123456789Aa@</p>
                <p>📧 alan@gmail.com - 🔑 123456789Aa@</p>
                <p>Igual ahora no estarian andando jeje</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginPage;
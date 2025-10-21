import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Users, Target, Award, ArrowRight, Brain } from 'lucide-react';

const LandingPage = () => { //Se usa para ir a otras rutas, por ejemplo (login)
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: 'Mejora tu concentración',
      description: 'Reduce distracciones y mantén el foco en tus estudios'
    },
    {
      icon: Users,
      title: 'Pactos grupales',
      description: 'Comprométete con tus amigos y alcancen metas juntos'
    },
    {
      icon: Target,
      title: 'Seguimiento de progreso',
      description: 'Visualiza tu avance y el de tu grupo en tiempo real'
    },
    {
      icon: Award,
      title: 'Sistema de logros',
      description: 'Gana puntos e insignias por tu disciplina'
    }
  ];

  return (
    <>
      <Helmet>
        <title>ConcenTrato - Mejora tu concentración con pactos grupales</title>
        <meta name="description" content="Aplicación para estudiantes universitarios que ayuda a mantener la concentración y reducir el uso de redes sociales mediante pactos grupales." />
      </Helmet>

      <div className="min-h-screen">
        {/* ================= HEADER ================= */}
        <header className="glass-effect sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <motion.div 
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {/* Logo personalizado */}
                <img 
                  src="/logo.png" 
                  alt="Logo ConcenTrato" 
                  className="w-10 h-10 object-contain"
                />
                {/* Texto con gradiente */}
                <span className="text-2xl font-bold">
                  <span className="text-black">Concen</span>
                  <span className="bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">
                    Trato
                  </span>
                </span>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Button 
                  onClick={() => navigate('/login')}
                  className="utec-gradient hover:opacity-90 transition-opacity"
                >
                  Iniciar sesión
                </Button>
              </motion.div>
            </div>
          </div>
        </header>

        {/* ================= MAIN ================= */}
        <main>
          <section className="container mx-auto px-4 py-20">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                  Mantén tu <span className="bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">concentración</span> con tus amigos
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                  ConcenTrato te ayuda a reducir el uso excesivo de redes sociales mediante pactos grupales. 
                  Comprométete con tus compañeros y alcancen sus metas académicas juntos.
                </p>
                <div className="flex gap-4">
                  <Button 
                    size="lg"
                    onClick={() => navigate('/register')}
                    className="utec-gradient hover:opacity-90 transition-opacity group"
                  >
                    Comenzar ahora
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Button 
                    size="lg"
                    variant="outline"
                    onClick={() => navigate('/login')}
                  >
                    Iniciar sesión
                  </Button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="glass-effect rounded-2xl p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 utec-gradient opacity-10 rounded-full blur-3xl"></div>
                  <img 
                    alt="Estudiantes concentrados trabajando juntos" 
                    className="w-full h-auto rounded-lg shadow-2xl relative z-10" 
                    src="https://images.unsplash.com/photo-1627423894921-c55a18a2de90" 
                  />
                </div>
              </motion.div>
            </div>
          </section>

          {/* ================= FEATURES ================= */}
          <section className="container mx-auto px-4 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold mb-4">¿Cómo funciona?</h2>
              <p className="text-xl text-gray-600">Características diseñadas para tu éxito académico</p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="glass-effect rounded-xl p-6 hover:shadow-2xl transition-all"
                >
                  <div className="w-12 h-12 utec-gradient rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ================= CALL TO ACTION ================= */}
          <section className="container mx-auto px-4 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-effect rounded-2xl p-12 text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 utec-gradient opacity-5"></div>
              <h2 className="text-4xl font-bold mb-4 relative z-10">¿Listo para mejorar tu concentración?</h2>
              <p className="text-xl text-gray-600 mb-8 relative z-10">
                Únete a ConcenTrato y comienza tu viaje hacia una mejor productividad
              </p>
              <Button 
                size="lg"
                onClick={() => navigate('/register')}
                className="utec-gradient hover:opacity-90 transition-opacity relative z-10"
              >
                Crear cuenta gratis
              </Button>
            </motion.div>
          </section>
        </main>

        {/* ================= FOOTER ================= */}
        <footer className="glass-effect mt-20">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-center md:text-left text-gray-600 flex-wrap">
              
              {/* Logo + texto con gradiente */}
              <div className="flex items-center gap-2">
                <img 
                  src="/logo.png" 
                  alt="Logo ConcenTrato" 
                  className="w-8 h-8 object-contain"
                />
                <span className="font-bold text-lg">
                  <span className="text-black">Concen</span>
                  <span className="bg-gradient-to-r from-[#00AEEF] to-cyan-600 bg-clip-text text-transparent">
                    Trato
                  </span>
                </span>
              </div>

              {/* Créditos */}
              <div className="flex flex-wrap justify-center md:justify-end gap-x-3 gap-y-1 text-sm md:text-base">
                <span>Creadores: <strong>Alan Ceballos</strong> - <strong>Juan Macchi</strong></span>
                <span>|</span>
                <span>Idea y Prototipo: <strong>Juan Suárez</strong> - <strong>Enzo Torres</strong> - <strong>Maximiliano Lopez</strong> - <strong>Facundo Soto</strong></span>
              </div>

            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;

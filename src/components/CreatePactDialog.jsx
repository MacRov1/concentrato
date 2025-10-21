import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const CreatePactDialog = ({ open, onOpenChange, onCreatePact }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    limite_tiempo: '',
    recompensa: '',
    castigo: '',
    duracion_dias: '',
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validaciones básicas
    if (!formData.limite_tiempo || !formData.duracion_dias) {
      alert('Debes indicar el límite de tiempo y la duración del pacto.');
      return;
    }

    onCreatePact({
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      limite_tiempo: parseInt(formData.limite_tiempo),
      castigo: formData.castigo,
      recompensa: formData.recompensa,
      duracion_dias: parseInt(formData.duracion_dias),
    });
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Crear nuevo pacto</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del pacto</Label>
            <Input
              id="nombre"
              placeholder="Ej: Sin redes sociales por 7 días"
              value={formData.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              placeholder="Describe el objetivo o reto del grupo..."
              value={formData.descripcion}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="limite_tiempo">Límite diario (minutos)</Label>
            <Input
              id="limite_tiempo"
              type="number"
              placeholder="Ej: 60"
              value={formData.limite_tiempo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="recompensa">Recompensa</Label>
              <Input
                id="recompensa"
                placeholder="Ej: Pizza para el grupo"
                value={formData.recompensa}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="castigo">Castigo</Label>
              <Input
                id="castigo"
                placeholder="Ej: Invitar café a todos"
                value={formData.castigo}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duracion_dias">Duración (días)</Label>
            <Input
              id="duracion_dias"
              type="number"
              placeholder="Ej: 7"
              value={formData.duracion_dias}
              onChange={handleChange}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full utec-gradient hover:opacity-90 transition-opacity"
          >
            Crear pacto
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePactDialog;

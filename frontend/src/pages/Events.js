import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { Calendar, MapPin, DollarSign, Plus, Check, X, Zap, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

export const Events = () => {
const { user } = useAuth();
const [events, setEvents] = useState([]);
const [showCreateDialog, setShowCreateDialog] = useState(false);
const [imagePreview, setImagePreview] = useState(null);

const [formData, setFormData] = useState({
title: '',
description: '',
date: '',
city: '',
entry_fee: 0,
is_official: false,
image_base64: ''
});

useEffect(() => {
fetchEvents();
}, []);

const fetchEvents = async () => {
try {
const response = await api.get('/events');
setEvents(response.data);
} catch (error) {
console.error('Failed to fetch events:', error);
}
};

const compressImage = (file) => {
return new Promise((resolve) => {
const reader = new FileReader();

```
  reader.onload = (event) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 1200;

      let width = img.width;
      let height = img.height;

      if (width > MAX_WIDTH) {
        height *= MAX_WIDTH / width;
        width = MAX_WIDTH;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };

    img.src = event.target.result;
  };

  reader.readAsDataURL(file);
});
```

};

const handleImageUpload = async (file) => {

```
if (!file.type.startsWith('image/')) {
  toast.error("Csak kép tölthető fel");
  return;
}

if (file.size > 5 * 1024 * 1024) {
  toast.error("A kép maximum 5MB lehet");
  return;
}

const compressed = await compressImage(file);

setFormData({
  ...formData,
  image_base64: compressed
});

setImagePreview(compressed);
```

};

const handleDrop = (e) => {
e.preventDefault();
const file = e.dataTransfer.files[0];
if (file) handleImageUpload(file);
};

const handleCreateEvent = async (e) => {
e.preventDefault();

```
try {

  await api.post('/events', formData);

  toast.success('Esemény létrehozva! Admin jóváhagyásra vár.');

  setShowCreateDialog(false);

  setFormData({
    title: '',
    description: '',
    date: '',
    city: '',
    entry_fee: 0,
    is_official: false,
    image_base64: ''
  });

  setImagePreview(null);

  fetchEvents();

} catch (error) {
  toast.error('Hiba történt');
}
```

};

const handleRSVP = async (eventId, status) => {
try {
await api.post(`/events/${eventId}/rsvp`, { status });
toast.success('RSVP rögzítve');
fetchEvents();
} catch {
toast.error('Hiba történt');
}
};

const handleHighlight = async (eventId) => {

```
if (!window.confirm('2000 Ft-ba kerül a kiemelés. Folytatod?')) return;

try {
  await api.post(`/events/${eventId}/highlight`);
  toast.success('Kiemelési kérelem elküldve!');
  fetchEvents();
} catch (error) {
  toast.error(error.response?.data?.detail || 'Hiba történt');
}
```

};

return ( <div className="min-h-screen bg-background">

```
  <Header />

  <div className="max-w-6xl mx-auto px-4 py-8">

    <div className="flex justify-between items-center mb-8">

      <h1 className="font-chakra text-4xl font-bold uppercase text-white">
        Események
      </h1>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>

        <DialogTrigger asChild>

          <Button className="bg-primary hover:bg-orange-600 font-chakra uppercase">
            <Plus className="w-4 h-4 mr-2" />
            Új esemény
          </Button>

        </DialogTrigger>

        <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-2xl">

          <DialogHeader>
            <DialogTitle className="font-chakra text-2xl uppercase">
              Esemény létrehozása
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateEvent} className="space-y-4">

            <div>
              <Label>Cím</Label>
              <Input
                value={formData.title}
                onChange={(e)=>setFormData({...formData,title:e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Leírás</Label>
              <Textarea
                value={formData.description}
                onChange={(e)=>setFormData({...formData,description:e.target.value})}
                required
              />
            </div>

            <div>

              <Label>Esemény kép</Label>

              <div
                onDragOver={(e)=>e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-zinc-700 rounded-xl p-6 text-center cursor-pointer hover:border-primary transition"
              >

                <Upload className="mx-auto mb-2 opacity-70"/>

                <p className="text-sm text-zinc-400">
                  Húzz ide egy képet vagy válassz fájlt
                </p>

                <Input
                  type="file"
                  accept="image/*"
                  className="mt-3"
                  onChange={(e)=>handleImageUpload(e.target.files[0])}
                />

              </div>

              {imagePreview && (
                <img
                  src={imagePreview}
                  className="mt-4 rounded-lg max-h-60 object-cover"
                />
              )}

            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <Label>Dátum</Label>
                <Input
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e)=>setFormData({...formData,date:e.target.value})}
                  required
                />
              </div>

              <div>
                <Label>Város</Label>
                <Input
                  value={formData.city}
                  onChange={(e)=>setFormData({...formData,city:e.target.value})}
                  required
                />
              </div>

            </div>

            <div>
              <Label>Belépő (Ft)</Label>
              <Input
                type="number"
                value={formData.entry_fee}
                onChange={(e)=>setFormData({...formData,entry_fee:parseFloat(e.target.value)})}
                required
              />
            </div>

            <div className="flex gap-2 items-center">

              <input
                type="checkbox"
                checked={formData.is_official}
                onChange={(e)=>setFormData({...formData,is_official:e.target.checked})}
              />

              <Label>Bejelentett esemény?</Label>

            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-orange-600 uppercase"
            >
              Létrehozás
            </Button>

          </form>

        </DialogContent>

      </Dialog>

    </div>

    <div className="grid md:grid-cols-3 gap-6">

      {events.map((event)=>(

        <Card key={event.event_id} className="bg-zinc-900">

          {event.image_base64 && (
            <img
              src={event.image_base64}
              className="w-full h-48 object-cover"
            />
          )}

          <CardHeader>

            <h3 className="font-bold text-xl">
              {event.title}
            </h3>

            <div className="text-sm text-zinc-400 space-y-1">

              <div className="flex items-center gap-2">
                <Calendar size={16}/>
                {format(new Date(event.date),'yyyy. MMM d. HH:mm',{locale:hu})}
              </div>

              <div className="flex items-center gap-2">
                <MapPin size={16}/>
                {event.city}
              </div>

              <div className="flex items-center gap-2">
                <DollarSign size={16}/>
                {event.entry_fee} Ft
              </div>

            </div>

          </CardHeader>

          <CardContent>

            <p className="text-sm text-zinc-300 mb-4">
              {event.description}
            </p>

            <div className="flex gap-2">

              <Button
                size="sm"
                onClick={()=>handleRSVP(event.event_id,'going')}
                className="flex-1 bg-green-600"
              >
                <Check size={16}/>
                Ott leszek
              </Button>

              <Button
                size="sm"
                onClick={()=>handleRSVP(event.event_id,'not_going')}
                className="flex-1 bg-red-600"
              >
                <X size={16}/>
                Nem
              </Button>

            </div>

          </CardContent>

        </Card>

      ))}

    </div>

  </div>

</div>
```

);
};

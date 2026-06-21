import { useState } from "react";
import { useParams } from "wouter";
import { AppLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Image as ImageIcon, Plus, Video, FileText, Music, Upload } from "lucide-react";
import { useListMedia, getListMediaQueryKey, useGetUploadUrl, useCreateMedia } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function FamilyGallery() {
  const { id } = useParams();
  const familyId = parseInt(id || "0", 10);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const { data: media, isLoading } = useListMedia(
    { familyId },
    { query: { enabled: !!familyId, queryKey: getListMediaQueryKey({ familyId }) } }
  );

  const getIconForType = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-6 w-6 text-primary" />;
      case 'audio': return <Music className="h-6 w-6 text-primary" />;
      case 'document': return <FileText className="h-6 w-6 text-primary" />;
      default: return <ImageIcon className="h-6 w-6 text-primary" />;
    }
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Family Gallery</h1>
            <p className="text-muted-foreground mt-1">Photos, documents, and media artifacts.</p>
          </div>
          
          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground">
                <Plus className="h-4 w-4 mr-2" /> Add Media
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload Artifact</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="file">Select File</Label>
                  <Input id="file" type="file" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="e.g., Grandparents Wedding" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Notes about this artifact..." />
                </div>
                <Button className="w-full mt-2" disabled={!selectedFile}>
                  <Upload className="h-4 w-4 mr-2" /> Upload
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="aspect-square rounded-xl" />)}
          </div>
        ) : media && media.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {media.map((item) => (
              <Card key={item.id} className="overflow-hidden group cursor-pointer border-card-border hover:border-primary/50 transition-colors">
                <div className="aspect-square bg-secondary/10 flex items-center justify-center relative">
                  {item.mediaType === 'photo' && item.url ? (
                    <img src={item.url} alt={item.title || "Media item"} className="w-full h-full object-cover" />
                  ) : (
                    getIconForType(item.mediaType)
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="text-white font-medium">View Details</span>
                  </div>
                </div>
                <CardContent className="p-3">
                  <p className="font-medium text-sm text-foreground truncate">{item.title || "Untitled"}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.takenDate ? new Date(item.takenDate).toLocaleDateString() : "Date unknown"}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-card rounded-xl border border-dashed border-border">
            <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <h3 className="text-lg font-medium text-foreground mb-1">Gallery is empty</h3>
            <p className="text-muted-foreground mb-4">No photos or documents have been added yet.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
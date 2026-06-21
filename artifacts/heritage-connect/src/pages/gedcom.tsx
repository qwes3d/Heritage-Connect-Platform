import { useState, useRef, useCallback } from "react";
import { useListFamilies, useGetFamily } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Upload, Download, FileText, CheckCircle, AlertCircle, Users, GitBranch, Loader2 } from "lucide-react";

interface ImportSummary {
  personsImported: number;
  personsSkipped: number;
  relationshipsImported: number;
  familyUnitsProcessed: number;
  notesFound: number;
  rawLines: number;
}

interface ImportResult {
  success: boolean;
  summary: ImportSummary;
}

function ImportSection() {
  const { data: families = [] } = useListFamilies();
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setStatus("idle");
    setResult(null);
    setErrorMessage("");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile],
  );

  const handleImport = async () => {
    if (!file) return;
    setStatus("uploading");
    setResult(null);
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (selectedFamilyId) formData.append("familyId", selectedFamilyId);

      const response = await fetch("/api/gedcom/import", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Import failed");
      setResult(data as ImportResult);
      setStatus("success");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "An error occurred");
      setStatus("error");
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Upload className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="font-serif text-lg">Import GEDCOM</CardTitle>
            <CardDescription>
              Upload a .ged file from Ancestry.com, MyHeritage, FamilySearch, or any genealogy software
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Family selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Add to family tree <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <Select value={selectedFamilyId} onValueChange={setSelectedFamilyId}>
            <SelectTrigger className="bg-background border-input">
              <SelectValue placeholder="Select a family to import into..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No specific family</SelectItem>
              {families.map((f) => (
                <SelectItem key={f.id} value={String(f.id)}>
                  {f.name} {f.surname ? `(${f.surname})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={[
            "relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200",
            isDragging
              ? "border-primary bg-primary/5"
              : file
                ? "border-primary/40 bg-primary/5"
                : "border-border hover:border-primary/40 hover:bg-primary/5",
          ].join(" ")}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".ged,.gedcom"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileText className="h-10 w-10 text-primary" />
              <p className="font-medium text-foreground">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB — click to change
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Upload className="h-10 w-10 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Drop your GEDCOM file here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse — .ged and .gedcom files accepted</p>
              </div>
              <div className="flex gap-2 mt-2">
                {["Ancestry.com", "MyHeritage", "FamilySearch", "MacFamilyTree"].map((src) => (
                  <Badge key={src} variant="outline" className="text-xs bg-background">
                    {src}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Import button */}
        <Button
          onClick={handleImport}
          disabled={!file || status === "uploading"}
          className="w-full bg-primary hover:bg-primary/90"
          size="lg"
        >
          {status === "uploading" ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Importing...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Import Family Tree
            </>
          )}
        </Button>

        {/* Success result */}
        {status === "success" && result && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 space-y-4">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
              <p className="font-semibold">Import complete</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 rounded-lg bg-white border border-green-100">
                <p className="text-2xl font-bold text-green-700">{result.summary.personsImported}</p>
                <p className="text-xs text-muted-foreground mt-1">People imported</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-white border border-green-100">
                <p className="text-2xl font-bold text-green-700">{result.summary.relationshipsImported}</p>
                <p className="text-xs text-muted-foreground mt-1">Relationships created</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-white border border-green-100">
                <p className="text-2xl font-bold text-green-700">{result.summary.familyUnitsProcessed}</p>
                <p className="text-xs text-muted-foreground mt-1">Family units</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-white border border-green-100">
                <p className="text-2xl font-bold text-muted-foreground">{result.summary.rawLines.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-1">Lines parsed</p>
              </div>
            </div>
            {result.summary.personsSkipped > 0 && (
              <p className="text-xs text-muted-foreground">
                {result.summary.personsSkipped} records skipped (duplicates or missing required fields)
              </p>
            )}
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-700">Import failed</p>
              <p className="text-sm text-red-600 mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ExportSection() {
  const { data: families = [] } = useListFamilies();
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>("");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!selectedFamilyId || selectedFamilyId === "none") return;
    setIsExporting(true);

    try {
      const response = await fetch(`/api/gedcom/export/${selectedFamilyId}`);
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const contentDisposition = response.headers.get("content-disposition") ?? "";
      const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
      const filename = filenameMatch?.[1] ?? "family.ged";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // silently fail — could add toast here
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/30">
            <Download className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <CardTitle className="font-serif text-lg">Export GEDCOM</CardTitle>
            <CardDescription>
              Download your family tree as a .ged file, compatible with any genealogy software
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Choose a family to export</label>
          <Select value={selectedFamilyId} onValueChange={setSelectedFamilyId}>
            <SelectTrigger className="bg-background border-input">
              <SelectValue placeholder="Select a family..." />
            </SelectTrigger>
            <SelectContent>
              {families.map((f) => (
                <SelectItem key={f.id} value={String(f.id)}>
                  {f.name} {f.surname ? `(${f.surname})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
          <p className="text-sm font-medium text-foreground">What gets exported</p>
          <ul className="space-y-1.5">
            {[
              { icon: Users, text: "All people in the selected family" },
              { icon: GitBranch, text: "Parent-child and spouse relationships" },
              { icon: FileText, text: "Birth dates, places, occupations, notes" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
          <p className="text-sm font-medium text-foreground">Compatible with</p>
          <div className="flex flex-wrap gap-2">
            {["Ancestry.com", "MyHeritage", "FamilySearch", "MacFamilyTree", "Gramps", "RootsMagic", "Legacy"].map(
              (app) => (
                <Badge key={app} variant="outline" className="text-xs bg-background">
                  {app}
                </Badge>
              ),
            )}
          </div>
        </div>

        <Button
          onClick={handleExport}
          disabled={!selectedFamilyId || selectedFamilyId === "none" || isExporting}
          className="w-full"
          variant="outline"
          size="lg"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Preparing download...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Download .ged File
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function GedcomPage() {
  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto p-6 lg:p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground tracking-tight">
            Import &amp; Export
          </h1>
          <p className="mt-2 text-muted-foreground leading-relaxed">
            Move your family history in or out of HeritageConnect using the GEDCOM 5.5.1 standard — 
            the universal format for genealogical data, supported by every major ancestry platform.
          </p>
        </div>

        {/* About GEDCOM */}
        <div className="rounded-xl border border-border bg-muted/20 p-5 flex gap-4">
          <FileText className="h-8 w-8 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">What is GEDCOM?</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              GEDCOM (Genealogical Data Communication) is the standard file format for storing and 
              exchanging family tree data. If you have an existing tree on Ancestry.com, MyHeritage, 
              or FamilySearch, you can export it as a .ged file and import it here in seconds.
            </p>
          </div>
        </div>

        <Separator />

        <div className="grid gap-6 lg:grid-cols-2">
          <ImportSection />
          <ExportSection />
        </div>
      </div>
    </AppLayout>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addPreference, removePreference } from "@/server/preference-actions";
import { Trash2 } from "lucide-react";

export type Preference = {
  id: string;
  type: string;
  entityType: string;
  entityValue: string;
  timePreference?: string | null;
};

export default function PreferencesClient({
  preferences,
  doctors,
  clinics,
  specialties,
}: {
  preferences: Preference[];
  doctors: { id: string; name: string }[];
  clinics: { id: string; name: string }[];
  specialties: string[];
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [prefType, setPrefType] = useState<"PRIMARY" | "SECONDARY">("PRIMARY");
  const [entityType, setEntityType] = useState<"DOCTOR" | "CLINIC" | "SPECIALTY">("DOCTOR");
  const [entityValue, setEntityValue] = useState("");
  const [timePreference, setTimePreference] = useState("Morning (9 AM - 12 PM)");

  const primary = preferences.find((p) => p.type === "PRIMARY");
  const secondaries = preferences.filter((p) => p.type === "SECONDARY");

  const getEntityName = (type: string, value: string) => {
    if (type === "DOCTOR") return doctors.find((d) => d.id === value)?.name || value;
    if (type === "CLINIC") return clinics.find((c) => c.id === value)?.name || value;
    return value;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityValue) return;

    setLoading(true);
    setError("");
    try {
      await addPreference(prefType, entityType, entityValue, timePreference);
      setEntityValue("");
    } catch (err: any) {
      setError(err.message || "Failed to add preference");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: string) => {
    setLoading(true);
    setError("");
    try {
      await removePreference(id);
    } catch (err: any) {
      setError(err.message || "Failed to remove preference");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Current Preferences */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Your Preferences</h2>
        
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Primary Preference</h3>
          {primary ? (
            <div className="flex items-center justify-between p-4 bg-teal-50 dark:bg-teal-900/10 border border-teal-100 dark:border-teal-800/50 rounded-lg">
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  {getEntityName(primary.entityType, primary.entityValue)}
                </p>
                <p className="text-sm text-slate-500 capitalize flex items-center gap-2 mt-1">
                  <span>{primary.entityType.toLowerCase()}</span>
                  {primary.timePreference && (
                    <>
                      <span className="text-slate-300 dark:text-slate-600">•</span>
                      <span>{primary.timePreference}</span>
                    </>
                  )}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleRemove(primary.id)} disabled={loading} className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <p className="text-slate-500 italic">No primary preference set.</p>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Secondary Preferences</h3>
          {secondaries.length > 0 ? (
            <div className="space-y-3">
              {secondaries.map((pref) => (
                <div key={pref.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {getEntityName(pref.entityType, pref.entityValue)}
                    </p>
                    <p className="text-sm text-slate-500 capitalize flex items-center gap-2 mt-1">
                      <span>{pref.entityType.toLowerCase()}</span>
                      {pref.timePreference && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span>{pref.timePreference}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleRemove(pref.id)} disabled={loading} className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 italic">No secondary preferences set.</p>
          )}
        </div>
      </div>

      {/* Add Preference */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Add a Preference</h2>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
        
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-950 dark:border-slate-800"
                value={prefType}
                onChange={(e) => setPrefType(e.target.value as any)}
                disabled={loading}
              >
                <option value="PRIMARY">Preference 1 (Primary)</option>
                <option value="SECONDARY">Preference 2 (Secondary)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-950 dark:border-slate-800"
                value={entityType}
                onChange={(e) => {
                  setEntityType(e.target.value as any);
                  setEntityValue("");
                }}
                disabled={loading}
              >
                <option value="DOCTOR">Doctor</option>
                <option value="CLINIC">Clinic / Hospital</option>
                <option value="SPECIALTY">Specialty</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-950 dark:border-slate-800"
                value={timePreference}
                onChange={(e) => setTimePreference(e.target.value)}
                disabled={loading}
              >
                <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Selection</label>
              <select
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-950 dark:border-slate-800"
                value={entityValue}
                onChange={(e) => setEntityValue(e.target.value)}
                disabled={loading}
                required
              >
                <option value="">Select...</option>
                {entityType === "DOCTOR" &&
                  doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                {entityType === "CLINIC" &&
                  clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                {entityType === "SPECIALTY" &&
                  specialties.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button type="submit" disabled={loading || !entityValue} className="bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-500/20">
              {loading ? "Saving..." : "Save Preference"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

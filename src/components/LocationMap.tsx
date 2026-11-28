import React, { useCallback, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Edit3, ExternalLink, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { updateHotelLocation } from '../lib/api.ts';
import { HotelLocation } from '../types/index.ts';

interface LocationMapProps {
  location: HotelLocation;
  onLocationUpdated: (next: HotelLocation) => void;
}

function HotelMarker({
  location,
}: {
  location: HotelLocation;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.lat, lng: location.lng }}
        onClick={() => setInfoOpen((prev) => !prev)}
        title="Athira Hotel"
      >
        <Pin
          background="#964B5B"
          borderColor="#49352F"
          glyphColor="#FFF8ED"
          scale={1.2}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="text-xs text-[#49352F] space-y-1 p-0.5">
            <p className="font-semibold text-sm">Athira Hotel</p>
            <p className="text-[#765C54]">{location.landmark}</p>
            <p className="text-[#765C54]">{location.addressText}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function LocationMap({ location, onLocationUpdated }: LocationMapProps) {
  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const { user, signInWithGoogle, getIdToken } = useAuth();
  const [editing, setEditing] = useState(false);
  const [addressText, setAddressText] = useState(location.addressText);
  const [landmark, setLandmark] = useState(location.landmark);
  const [latInput, setLatInput] = useState(String(location.lat));
  const [lngInput, setLngInput] = useState(String(location.lng));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaveError(null);
      const lat = Number(latInput);
      const lng = Number(lngInput);
      if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        setSaveError('Please enter valid latitude (-90 to 90) and longitude (-180 to 180).');
        return;
      }

      try {
        setSaving(true);
        let token = await getIdToken();
        if (!token) {
          await signInWithGoogle();
          token = await getIdToken();
        }
        if (!token) {
          setSaveError('Please sign in with Google to save the hotel address.');
          return;
        }
        const res = await updateHotelLocation(
          { addressText, landmark, lat, lng },
          token
        );
        onLocationUpdated(res.location);
        setEditing(false);
      } catch (err: any) {
        setSaveError(err.message || 'Unable to save location.');
      } finally {
        setSaving(false);
      }
    },
    [addressText, landmark, latInput, lngInput, getIdToken, signInWithGoogle, onLocationUpdated]
  );

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${location.lat},${location.lng}`
  )}`;

  return (
    <div className="bg-white border border-[#F4C6CF] rounded-2xl overflow-hidden shadow-sm">
      <div className="px-6 py-4 bg-[#FFF8ED] border-b border-[#F4C6CF] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#964B5B]" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#49352F]">
              Location & Directions
            </h3>
          </div>
          <p className="text-xs text-[#765C54]">
            {location.isConfigured
              ? location.addressText
              : 'Configurable location pin — update with the final Athira Hotel street address when ready.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full border border-[#F4C6CF] text-xs font-medium text-[#49352F] hover:bg-[#FBE5E8] transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{editing ? 'Cancel' : 'Configure Address'}</span>
          </button>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full bg-[#964B5B] text-white text-xs font-medium hover:bg-[#7D3C4A] transition-colors"
          >
            <span>Open in Maps</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-5 bg-[#FBE5E8]/40 border-b border-[#F4C6CF] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#49352F] mb-1">
                Landmark / Title
              </label>
              <input
                type="text"
                required
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F4C6CF] bg-white text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#49352F] mb-1">
                Street Address
              </label>
              <input
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F4C6CF] bg-white text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#49352F] mb-1">
                Latitude
              </label>
              <input
                type="text"
                required
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F4C6CF] bg-white text-sm font-mono text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#49352F] mb-1">
                Longitude
              </label>
              <input
                type="text"
                required
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#F4C6CF] bg-white text-sm font-mono text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
              />
            </div>
          </div>

          {saveError && <p className="text-xs text-red-700">{saveError}</p>}

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#765C54]">
              {user
                ? `Signed in as ${user.email}`
                : 'Google sign-in required to save location settings'}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 min-h-[38px] rounded-full bg-[#964B5B] text-white text-xs font-medium hover:bg-[#7D3C4A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Location'}
            </button>
          </div>
        </form>
      )}

      {mapsApiKey ? (
        <div className="w-full h-[380px]">
          <APIProvider apiKey={mapsApiKey} language="en" region="IN">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              center={{ lat: location.lat, lng: location.lng }}
              defaultZoom={15}
              gestureHandling="cooperative"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '380px' }}
            >
              <HotelMarker location={location} />
            </GoogleMap>
          </APIProvider>
        </div>
      ) : (
        <div className="h-[320px] bg-gradient-to-br from-[#FBE5E8]/70 via-[#FFF8ED] to-[#F4C6CF]/50 flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-white border border-[#F4C6CF] flex items-center justify-center text-[#964B5B] shadow-sm">
            <MapPin className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md">
            <p className="font-display text-lg font-semibold text-[#49352F]">
              {location.landmark}
            </p>
            <p className="text-sm text-[#765C54]">{location.addressText}</p>
            <p className="text-xs font-mono text-[#765C54] tabular-nums">
              Coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

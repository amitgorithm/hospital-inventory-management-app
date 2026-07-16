import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download } from 'lucide-react';

export default function QRCodeModal({ asset, onClose }) {
  const cardRef = useRef(null);

  // Close on Escape, matching the app's existing modals.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const qrValue = JSON.stringify({
    tag: asset.asset_tag,
    name: asset.name,
    url: 'https://hospital-inventory-management-app.vercel.app/assets',
  });

  const handleDownload = () => {
    const svg = cardRef.current?.querySelector('svg');
    if (!svg) return;

    // Serialize the rendered SVG, ensuring the namespace is present so Image() can load it.
    let svgStr = new XMLSerializer().serializeToString(svg);
    if (!svgStr.includes('xmlns=')) {
      svgStr = svgStr.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      // Render at 2x for a crisp PNG on a solid white background.
      const scale = 2;
      const dim = svg.width?.baseVal?.value || 200;
      const canvas = document.createElement('canvas');
      canvas.width = dim * scale;
      canvas.height = dim * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${asset.asset_tag}-qrcode.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    img.onerror = () => { URL.revokeObjectURL(url); };
    img.src = url;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div ref={cardRef} className="relative bg-white rounded-xl shadow-xl w-full max-w-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-gray-800">Asset QR Code</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <QRCodeSVG
            value={qrValue}
            size={200}
            level="H"
            includeMargin={true}
            className="mx-auto"
          />

          <div className="mt-5 space-y-1">
            <p className="font-semibold text-gray-800 text-center">{asset.name}</p>
            <p className="text-sm text-gray-500 text-center">{asset.asset_tag}</p>
            <p className="text-xs text-gray-400 text-center">{asset.department_name || 'Unassigned'}</p>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button
              onClick={onClose}
              className="w-full border border-slate-300 text-slate-600 hover:bg-slate-50 font-medium rounded-lg px-4 py-2.5 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

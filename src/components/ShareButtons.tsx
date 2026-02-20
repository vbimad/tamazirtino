import React, { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useSettings } from '../contexts/SettingsContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  image?: string;
  compact?: boolean;
}

// ---------------------------------------------------------------------------
// SVG Icons (inline to avoid external dependencies)
// ---------------------------------------------------------------------------
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Platform definitions
// ---------------------------------------------------------------------------
interface Platform {
  name: string;
  labelEn: string;
  labelAr: string;
  color: string;
  hoverColor: string;
  icon: React.FC<{ className?: string }>;
  getUrl: (url: string, title: string) => string;
}

const platforms: Platform[] = [
  {
    name: 'Facebook',
    labelEn: 'Facebook',
    labelAr: '\u0641\u064A\u0633\u0628\u0648\u0643',
    color: '#1877F2',
    hoverColor: '#166FE5',
    icon: FacebookIcon,
    getUrl: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    name: 'Twitter',
    labelEn: 'X',
    labelAr: '\u0625\u0643\u0633',
    color: '#000000',
    hoverColor: '#333333',
    icon: XIcon,
    getUrl: (url, title) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    name: 'WhatsApp',
    labelEn: 'WhatsApp',
    labelAr: '\u0648\u0627\u062A\u0633\u0627\u0628',
    color: '#25D366',
    hoverColor: '#20BD5A',
    icon: WhatsAppIcon,
    getUrl: (url, title) =>
      `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`,
  },
  {
    name: 'LinkedIn',
    labelEn: 'LinkedIn',
    labelAr: '\u0644\u064A\u0646\u0643\u062F\u0625\u0646',
    color: '#0A66C2',
    hoverColor: '#084D93',
    icon: LinkedInIcon,
    getUrl: (url) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    name: 'Telegram',
    labelEn: 'Telegram',
    labelAr: '\u062A\u064A\u0644\u064A\u062C\u0631\u0627\u0645',
    color: '#0088cc',
    hoverColor: '#006DA3',
    icon: TelegramIcon,
    getUrl: (url, title) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const ShareButtons = React.memo(function ShareButtons({ url, title, compact = false }: ShareButtonsProps) {
  const { t } = useSettings();
  const [hoveredPlatform, setHoveredPlatform] = useState<string | null>(null);

  const btnSize = compact ? 'w-8 h-8' : 'w-10 h-10';
  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';

  function openShareWindow(shareUrl: string) {
    const width = 600;
    const height = 400;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    window.open(
      shareUrl,
      'share',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes,resizable=yes`,
    );
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('Link copied!', '\u062A\u0645 \u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637!', 'Lien copié !'));
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      toast.success(t('Link copied!', '\u062A\u0645 \u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637!', 'Lien copié !'));
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-500 font-medium mr-1">
        {t('Share:', '\u0645\u0634\u0627\u0631\u0643\u0629:', 'Partager :')}
      </span>

      {platforms.map((platform, index) => {
        const Icon = platform.icon;
        return (
          <motion.button
            key={platform.name}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            onClick={() => openShareWindow(platform.getUrl(url, title))}
            onMouseEnter={() => setHoveredPlatform(platform.name)}
            onMouseLeave={() => setHoveredPlatform(null)}
            className={`${btnSize} rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 relative`}
            style={{ backgroundColor: platform.color }}
            title={t(platform.labelEn, platform.labelAr)}
            aria-label={t(`Share on ${platform.labelEn}`, `\u0645\u0634\u0627\u0631\u0643\u0629 \u0639\u0644\u0649 ${platform.labelAr}`)}
          >
            <Icon className={iconSize} />
            {/* Tooltip */}
            {hoveredPlatform === platform.name && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap pointer-events-none z-10"
              >
                {t(platform.labelEn, platform.labelAr)}
                <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
              </motion.span>
            )}
          </motion.button>
        );
      })}

      {/* Copy Link button */}
      <motion.button
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, delay: platforms.length * 0.05 }}
        onClick={handleCopyLink}
        onMouseEnter={() => setHoveredPlatform('copy')}
        onMouseLeave={() => setHoveredPlatform(null)}
        className={`${btnSize} rounded-full flex items-center justify-center bg-gray-600 hover:bg-gray-700 text-white transition-all hover:scale-110 active:scale-95 relative`}
        title={t('Copy link', '\u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637', 'Copier le lien')}
        aria-label={t('Copy link', '\u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637', 'Copier le lien')}
      >
        <CopyIcon className={iconSize} />
        {/* Tooltip */}
        {hoveredPlatform === 'copy' && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap pointer-events-none z-10"
          >
            {t('Copy link', '\u0646\u0633\u062E \u0627\u0644\u0631\u0627\u0628\u0637', 'Copier le lien')}
            <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
          </motion.span>
        )}
      </motion.button>
    </div>
  );
});

export default ShareButtons;

import React from 'react';
import type { DecorationId } from '../../types/growth';

interface DecorationIllustrationProps {
  decorationId: DecorationId;
  size?: number;
  locked?: boolean;
  className?: string;
}

export const DecorationIllustration: React.FC<DecorationIllustrationProps> = ({
  decorationId,
  size = 64,
  locked = false,
  className = '',
}) => {
  const ink = locked ? '#9E9396' : '#5D4B47';
  const wood = locked ? '#CCC4C6' : '#D5A983';
  const woodDark = locked ? '#B8B0B2' : '#B68662';
  const blush = locked ? '#D8D1D3' : '#F7B7C8';
  const mint = locked ? '#CFD6D3' : '#BFE3D8';
  const butter = locked ? '#DFDCDA' : '#FBE6A2';
  const blue = locked ? '#CDD4DA' : '#B8DCF2';

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className}>
      {decorationId === 'wooden-bench' && (
        <g>
          <rect x="14" y="34" width="52" height="14" rx="4" fill={wood} stroke={ink} strokeWidth="2" />
          <line x1="14" y1="41" x2="66" y2="41" stroke={ink} strokeWidth="1.6" />
          <rect x="12" y="48" width="56" height="8" rx="3" fill={woodDark} stroke={ink} strokeWidth="2" />
          <path d="M18 56v12M62 56v12M20 34v-4M60 34v-4" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {decorationId === 'birdhouse' && (
        <g>
          <line x1="40" y1="48" x2="40" y2="70" stroke={woodDark} strokeWidth="4" strokeLinecap="round" />
          <rect x="24" y="28" width="32" height="24" rx="3" fill={butter} stroke={ink} strokeWidth="2" />
          <path d="M18 30L40 12l22 18z" fill={blush} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="40" cy="39" r="5" fill={ink} />
          <line x1="40" y1="47" x2="46" y2="47" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {decorationId === 'garden-fountain' && (
        <g>
          <ellipse cx="40" cy="60" rx="26" ry="9" fill={blue} stroke={ink} strokeWidth="2" />
          <rect x="33" y="36" width="14" height="22" rx="3" fill={locked ? '#D5D0D2' : '#E9E2DC'} stroke={ink} strokeWidth="2" />
          <ellipse cx="40" cy="36" rx="16" ry="5" fill={locked ? '#E2DDDD' : '#F4EFEA'} stroke={ink} strokeWidth="2" />
          <path d="M40 32c-4-10-12-10-14-2M40 32c4-10 12-10 14-2" stroke={blue} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {decorationId === 'mushroom-house' && (
        <g>
          <path d="M24 44h32v22H24z" fill={locked ? '#DDD7D9' : '#FFF7EE'} stroke={ink} strokeWidth="2" />
          <path d="M14 45C14 23 66 23 66 45z" fill={blush} stroke={ink} strokeWidth="2" />
          <circle cx="30" cy="34" r="4" fill="#FFFDF8" />
          <circle cx="48" cy="31" r="3.5" fill="#FFFDF8" />
          <circle cx="56" cy="39" r="2.5" fill="#FFFDF8" />
          <path d="M35 66V52a5 5 0 0 1 10 0v14z" fill={wood} stroke={ink} strokeWidth="2" />
        </g>
      )}

      {decorationId === 'fairy-lights' && (
        <g>
          <path d="M8 24Q40 44 72 24" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          {[18, 30, 42, 54, 64].map((x, idx) => (
            <g key={x}>
              <circle cx={x} cy={idx % 2 === 0 ? 33 : 35} r="5" fill={butter} stroke={ink} strokeWidth="1.6" />
              {!locked && <circle cx={x} cy={idx % 2 === 0 ? 33 : 35} r="8" fill="#FBE6A2" opacity="0.35" />}
            </g>
          ))}
        </g>
      )}

      {decorationId === 'wooden-fence' && (
        <g>
          <rect x="10" y="38" width="60" height="5" rx="2" fill={wood} stroke={ink} strokeWidth="1.8" />
          <rect x="10" y="52" width="60" height="5" rx="2" fill={wood} stroke={ink} strokeWidth="1.8" />
          {[16, 32, 48, 60].map((x) => (
            <path
              key={x}
              d={`M${x} 66V30l4-6 4 6v36z`}
              fill={locked ? '#E2DDDD' : '#FFF8F0'}
              stroke={ink}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          ))}
        </g>
      )}

      {decorationId === 'butterfly' && (
        <g>
          <ellipse cx="30" cy="34" rx="11" ry="9" fill={blush} stroke={ink} strokeWidth="2" />
          <ellipse cx="50" cy="34" rx="11" ry="9" fill={blush} stroke={ink} strokeWidth="2" />
          <ellipse cx="32" cy="46" rx="8" ry="7" fill={butter} stroke={ink} strokeWidth="2" />
          <ellipse cx="48" cy="46" rx="8" ry="7" fill={butter} stroke={ink} strokeWidth="2" />
          <rect x="38" y="28" width="4" height="24" rx="2" fill={ink} />
          <path d="M39 28c-2-5-5-6-7-5M41 28c2-5 5-6 7-5" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {decorationId === 'garden-pond' && (
        <g>
          <ellipse cx="40" cy="48" rx="28" ry="15" fill={blue} stroke={ink} strokeWidth="2" />
          <circle cx="31" cy="46" r="6" fill={mint} stroke={ink} strokeWidth="1.6" />
          <circle cx="50" cy="51" r="5" fill={mint} stroke={ink} strokeWidth="1.6" />
          <circle cx="31" cy="44" r="2.5" fill={blush} />
        </g>
      )}

      {decorationId === 'picnic-table' && (
        <g>
          <rect x="14" y="42" width="52" height="10" rx="3" fill={blush} stroke={ink} strokeWidth="2" />
          <path d="M22 52l-6 14M58 52l6 14M28 52h24" stroke={woodDark} strokeWidth="3" strokeLinecap="round" />
          <rect x="28" y="34" width="10" height="8" rx="2" fill={butter} stroke={ink} strokeWidth="1.6" />
          <circle cx="48" cy="38" r="4" fill={mint} stroke={ink} strokeWidth="1.6" />
        </g>
      )}

      {decorationId === 'flower-arch' && (
        <g>
          <path d="M18 68V38a22 22 0 0 1 44 0v30" stroke={mint} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M18 68V38a22 22 0 0 1 44 0v30" stroke={ink} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {[
            [20, 36, blush],
            [28, 22, butter],
            [40, 17, blush],
            [52, 22, butter],
            [60, 36, blush],
          ].map(([cx, cy, fill], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r="5" fill={fill as string} stroke={ink} strokeWidth="1.6" />
          ))}
        </g>
      )}
    </svg>
  );
};

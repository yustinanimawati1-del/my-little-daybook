import React from 'react';
import type { AvatarId } from '../../types';

interface DoodleProps {
  className?: string;
  size?: number;
}

const STROKE = '#4A3C39';

export const BearDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Ears */}
    <circle cx="17" cy="20" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="17" cy="20" r="4" fill="#F6B7C1" />
    <circle cx="47" cy="20" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="47" cy="20" r="4" fill="#F6B7C1" />
    {/* Head */}
    <path
      d="M14 35C14 23 22 17 32 17C42 17 50 23 50 35C50 47 42 52 32 52C22 52 14 47 14 35Z"
      fill="#F3D9BE"
      stroke={STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Muzzle */}
    <ellipse cx="32" cy="39" rx="8.5" ry="6.5" fill="#FFF7EE" />
    {/* Cheeks */}
    <ellipse cx="20.5" cy="38" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    <ellipse cx="43.5" cy="38" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    {/* Eyes */}
    <circle cx="24" cy="32" r="2" fill={STROKE} />
    <circle cx="40" cy="32" r="2" fill={STROKE} />
    {/* Nose & Smile */}
    <ellipse cx="32" cy="36.5" rx="2.4" ry="1.6" fill={STROKE} />
    <path
      d="M29 40C30.2 41.8 33.8 41.8 35 40"
      stroke={STROKE}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const BearFocusDoodle: React.FC<DoodleProps> = ({ className = '', size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Ears */}
    <circle cx="17" cy="20" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="17" cy="20" r="4" fill="#F6B7C1" />
    <circle cx="47" cy="20" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="47" cy="20" r="4" fill="#F6B7C1" />
    {/* Tiny focus sprout on top */}
    <path d="M32 17V11" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
    <path
      d="M32 12C32 8.5 36.5 7.5 38 10.5C36 12.5 33.5 12.5 32 12Z"
      fill="#B7DFC8"
      stroke={STROKE}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Head */}
    <path
      d="M14 35C14 23 22 17 32 17C42 17 50 23 50 35C50 47 42 52 32 52C22 52 14 47 14 35Z"
      fill="#F3D9BE"
      stroke={STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Muzzle & Cheeks */}
    <ellipse cx="32" cy="39" rx="8.5" ry="6.5" fill="#FFF7EE" />
    <ellipse cx="20.5" cy="38" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    <ellipse cx="43.5" cy="38" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    {/* Round glasses */}
    <circle cx="24" cy="32" r="5.2" fill="#FFFFFF" fillOpacity="0.45" stroke={STROKE} strokeWidth="1.8" />
    <circle cx="40" cy="32" r="5.2" fill="#FFFFFF" fillOpacity="0.45" stroke={STROKE} strokeWidth="1.8" />
    <path d="M29.2 32H34.8" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
    {/* Eyes */}
    <circle cx="24" cy="32" r="1.9" fill={STROKE} />
    <circle cx="40" cy="32" r="1.9" fill={STROKE} />
    {/* Nose & Smile */}
    <ellipse cx="32" cy="36.5" rx="2.4" ry="1.6" fill={STROKE} />
    <path d="M29 40C30.2 41.8 33.8 41.8 35 40" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const BearStudyDoodle: React.FC<DoodleProps> = ({ className = '', size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Ears */}
    <circle cx="17" cy="18" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="17" cy="18" r="4" fill="#F6B7C1" />
    <circle cx="47" cy="18" r="8" fill="#E9C7A7" stroke={STROKE} strokeWidth="2.4" />
    <circle cx="47" cy="18" r="4" fill="#F6B7C1" />
    {/* Head */}
    <path
      d="M14 33C14 21 22 15 32 15C42 15 50 21 50 33C50 45 42 50 32 50C22 50 14 45 14 33Z"
      fill="#F3D9BE"
      stroke={STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Muzzle & Cheeks */}
    <ellipse cx="32" cy="37" rx="8.5" ry="6" fill="#FFF7EE" />
    <ellipse cx="20.5" cy="36" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    <ellipse cx="43.5" cy="36" rx="3.2" ry="2" fill="#F7B7C8" opacity="0.8" />
    {/* Eyes */}
    <circle cx="24" cy="30" r="2" fill={STROKE} />
    <circle cx="40" cy="30" r="2" fill={STROKE} />
    {/* Nose & Smile */}
    <ellipse cx="32" cy="34.5" rx="2.4" ry="1.6" fill={STROKE} />
    <path d="M29 38C30.2 39.8 33.8 39.8 35 38" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
    {/* Tiny open notebook below */}
    <path
      d="M18 47C23 44.5 28 45 32 48C36 45 41 44.5 46 47V57C41 54.5 36 55 32 58C28 55 23 54.5 18 57V47Z"
      fill="#FFFDF9"
      stroke={STROKE}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M32 48V58" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const BearMascot: React.FC<DoodleProps & { mood?: 'welcome' | 'focus' | 'study' }> = ({
  mood = 'welcome',
  className = '',
  size = 44,
}) => {
  if (mood === 'focus') return <BearFocusDoodle className={className} size={size} />;
  if (mood === 'study') return <BearStudyDoodle className={className} size={size} />;
  return <BearDoodle className={className} size={size} />;
};

export const RabbitDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Ears */}
    <path
      d="M22 25C20 13 22 7 25.5 7C29 7 29.5 14 28.5 23"
      fill="#FFF9F5"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <path d="M24.5 12C24.5 15 24.5 18 25 21" stroke="#F6B7C1" strokeWidth="2.5" strokeLinecap="round" />
    <path
      d="M42 25C44 13 42 7 38.5 7C35 7 34.5 14 35.5 23"
      fill="#FFF9F5"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <path d="M39.5 12C39.5 15 39.5 18 39 21" stroke="#F6B7C1" strokeWidth="2.5" strokeLinecap="round" />
    {/* Head */}
    <path
      d="M15 37C15 26 22 22 32 22C42 22 49 26 49 37C49 48 41 53 32 53C23 53 15 48 15 37Z"
      fill="#FFFDF9"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Cheeks */}
    <ellipse cx="21" cy="40" rx="3.5" ry="2.1" fill="#F8BDCB" opacity="0.85" />
    <ellipse cx="43" cy="40" rx="3.5" ry="2.1" fill="#F8BDCB" opacity="0.85" />
    {/* Eyes */}
    <circle cx="25" cy="35" r="2" fill={STROKE} />
    <circle cx="39" cy="35" r="2" fill={STROKE} />
    {/* Nose & Mouth */}
    <path d="M30.5 39L32 40.5L33.5 39" stroke="#E889A2" strokeWidth="2" strokeLinecap="round" />
    <path d="M29.5 42.5C31 44 33 44 34.5 42.5" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const CatDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Head & Ears */}
    <path
      d="M16 26L14 13L25 20C27.2 19.3 29.6 19 32 19C34.4 19 36.8 19.3 39 20L50 13L48 26C50.5 29.5 51.5 34 51 38.5C50 47.5 42 52 32 52C22 52 14 47.5 13 38.5C12.5 34 13.5 29.5 16 26Z"
      fill="#FBEBD7"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    {/* Inner Ears */}
    <path d="M18 22L17.5 17L22.5 20.2" fill="#F7B7C8" />
    <path d="M46 22L46.5 17L41.5 20.2" fill="#F7B7C8" />
    {/* Eyes */}
    <circle cx="24" cy="34" r="2" fill={STROKE} />
    <circle cx="40" cy="34" r="2" fill={STROKE} />
    {/* Cheeks */}
    <ellipse cx="20" cy="39" rx="3" ry="1.8" fill="#F7B7C8" opacity="0.8" />
    <ellipse cx="44" cy="39" rx="3" ry="1.8" fill="#F7B7C8" opacity="0.8" />
    {/* Whiskers */}
    <path d="M10 35H16M10 39H16M48 35H54M48 39H54" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
    {/* Mouth */}
    <path d="M29 39.5C30 41 31.5 41 32 39.5C32.5 41 34 41 35 39.5" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const ChickDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Tuft */}
    <path d="M31 15C29 10 33 8 34 13C36 9 39 11 36 15" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
    {/* Body */}
    <path
      d="M15 36C15 23 22 16 32 16C42 16 49 23 49 36C49 46 42 52 32 52C22 52 15 46 15 36Z"
      fill="#FDE99B"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Wings */}
    <path d="M15 35C11 37 11 42 16 43" fill="#FDE99B" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
    <path d="M49 35C53 37 53 42 48 43" fill="#FDE99B" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
    {/* Eyes & Cheeks */}
    <circle cx="24" cy="32" r="2" fill={STROKE} />
    <circle cx="40" cy="32" r="2" fill={STROKE} />
    <ellipse cx="20" cy="36" rx="2.8" ry="1.8" fill="#F6A6B2" opacity="0.85" />
    <ellipse cx="44" cy="36" rx="2.8" ry="1.8" fill="#F6A6B2" opacity="0.85" />
    {/* Beak */}
    <path d="M29 34.5L32 37.5L35 34.5Z" fill="#F59B62" stroke={STROKE} strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);

export const StrawberryDoodle: React.FC<DoodleProps> = ({ className = '', size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Body */}
    <path
      d="M17 27C16 19 23 17 32 17C41 17 48 19 47 27C46 39 39 51 32 52C25 51 18 39 17 27Z"
      fill="#F79BAE"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Leaves */}
    <path
      d="M22 18C25 14 29 14 32 17C35 14 39 14 42 18C38 20 35 20 32 18C29 20 26 20 22 18Z"
      fill="#A7D49B"
      stroke={STROKE}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M32 16V11" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
    {/* Seeds */}
    <circle cx="25" cy="28" r="1.2" fill="#FFF7E2" />
    <circle cx="38" cy="29" r="1.2" fill="#FFF7E2" />
    <circle cx="32" cy="34" r="1.2" fill="#FFF7E2" />
    <circle cx="27" cy="40" r="1.2" fill="#FFF7E2" />
    <circle cx="36" cy="41" r="1.2" fill="#FFF7E2" />
  </svg>
);

export const TeacupDoodle: React.FC<DoodleProps> = ({ className = '', size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Steam */}
    <path d="M26 18C24 14 28 12 26 8" stroke="#C5B0A6" strokeWidth="2" strokeLinecap="round" />
    <path d="M35 17C33 13 37 11 35 7" stroke="#C5B0A6" strokeWidth="2" strokeLinecap="round" />
    {/* Handle */}
    <path d="M44 29C51 29 52 39 44 40" stroke={STROKE} strokeWidth="2.3" strokeLinecap="round" />
    {/* Cup */}
    <path
      d="M16 25H44V35C44 44 38 49 30 49C22 49 16 44 16 35V25Z"
      fill="#FBEAE0"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    {/* Saucer */}
    <path d="M12 50C20 53 40 53 48 50" stroke={STROKE} strokeWidth="2.3" strokeLinecap="round" />
    {/* Cute smile */}
    <circle cx="25" cy="34" r="1.5" fill={STROKE} />
    <circle cx="35" cy="34" r="1.5" fill={STROKE} />
    <path d="M28 37.5C29.5 39 30.5 39 32 37.5" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const FlowerDoodle: React.FC<DoodleProps> = ({ className = '', size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="24" cy="13" r="6" fill="#FAD2DF" stroke={STROKE} strokeWidth="2" />
    <circle cx="34" cy="20" r="6" fill="#FAD2DF" stroke={STROKE} strokeWidth="2" />
    <circle cx="30" cy="32" r="6" fill="#FAD2DF" stroke={STROKE} strokeWidth="2" />
    <circle cx="18" cy="32" r="6" fill="#FAD2DF" stroke={STROKE} strokeWidth="2" />
    <circle cx="14" cy="20" r="6" fill="#FAD2DF" stroke={STROKE} strokeWidth="2" />
    <circle cx="24" cy="24" r="5.5" fill="#FBE498" stroke={STROKE} strokeWidth="2" />
  </svg>
);

export const StarDoodle: React.FC<DoodleProps> = ({ className = '', size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 5L23.8 14.2L33.5 15.2L26.2 21.8L28.2 31.5L20 26.5L11.8 31.5L13.8 21.8L6.5 15.2L16.2 14.2L20 5Z"
      fill="#FBE6A2"
      stroke={STROKE}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HeartDoodle: React.FC<DoodleProps> = ({ className = '', size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 33C20 33 7 24.5 7 15.5C7 11.2 10.4 8 14.5 8C17.2 8 19.2 9.4 20 11.2C20.8 9.4 22.8 8 25.5 8C29.6 8 33 11.2 33 15.5C33 24.5 20 33 20 33Z"
      fill="#F7B7C8"
      stroke={STROKE}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const NotebookDoodle: React.FC<DoodleProps> = ({ className = '', size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect x="15" y="10" width="36" height="44" rx="5" fill="#FFFDF8" stroke={STROKE} strokeWidth="2.3" />
    <path d="M23 10V54" stroke="#E889A2" strokeWidth="2" />
    <path d="M12 19H18M12 28H18M12 37H18M12 46H18" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M29 24H43M29 32H43M29 40H38" stroke="#B6A8A4" strokeWidth="2" strokeLinecap="round" />
    <circle cx="39" cy="40" r="2.2" fill="#FBE6A2" stroke={STROKE} strokeWidth="1.5" />
  </svg>
);

export const PlantDoodle: React.FC<DoodleProps> = ({ className = '', size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 36H43L40 52H24L21 36Z" fill="#E8B4A0" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M19 36H45" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M32 36V22" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
    <path d="M32 27C25 27 21 22 22 17C27 17 31 21 32 27Z" fill="#B8D4BE" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
    <path d="M32 23C39 23 43 18 42 13C37 13 33 17 32 23Z" fill="#9CC4A6" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export const BreadDoodle: React.FC<DoodleProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 30C12 24 16 16 32 16C48 16 52 24 48 30V46C48 48.5 46 50 43 50H21C18 50 16 48.5 16 46V30Z"
      fill="#F5D3A6"
      stroke={STROKE}
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <path
      d="M21 31C18 26 21 21 32 21C43 21 46 26 43 31V45H21V31Z"
      fill="#FFF6E6"
    />
    <circle cx="28" cy="34" r="1.5" fill={STROKE} />
    <circle cx="36" cy="34" r="1.5" fill={STROKE} />
    <path d="M30.5 37.5C31.5 38.8 32.5 38.8 33.5 37.5" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const ShoppingBasketDoodle: React.FC<DoodleProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path d="M22 27L28 16M42 27L36 16" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M14 27H50L46 49H18L14 27Z" fill="#F7DFC2" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
    <path d="M12 27H52" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M24 33V43M32 33V43M40 33V43" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const CloudDoodle: React.FC<DoodleProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 44"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M17 34H46C51 34 54 30 54 26C54 22 51 18.5 46.5 18.2C45 12 39.5 8 33 8C26.5 8 21.5 12.2 20 18C14.8 18.5 11 22 11 26.5C11 31 13.8 34 17 34Z"
      fill="#EEF6FB"
      stroke={STROKE}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChibiSakuraDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Hair back */}
    <path d="M14 34C14 19 21 12 32 12C43 12 50 19 50 34V47C50 50 47 52 44 52H20C17 52 14 50 14 47V34Z" fill="#F9C5D5" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
    {/* Face */}
    <circle cx="32" cy="34" r="14.5" fill="#FFF2E8" stroke={STROKE} strokeWidth="2.2" />
    {/* Bangs */}
    <path d="M18 30C21 22 27 20 32 20C37 20 43 22 46 30C42 26 37 25 32 27C27 25 22 26 18 30Z" fill="#F9C5D5" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
    {/* Sakura hairpin */}
    <circle cx="43" cy="21" r="4" fill="#F48FB1" stroke={STROKE} strokeWidth="1.7" />
    <circle cx="43" cy="21" r="1.4" fill="#FFF59D" />
    {/* Eyes & Blush */}
    <circle cx="26.5" cy="35" r="2.2" fill={STROKE} />
    <circle cx="37.5" cy="35" r="2.2" fill={STROKE} />
    <circle cx="25.8" cy="34.2" r="0.8" fill="#FFFFFF" />
    <circle cx="36.8" cy="34.2" r="0.8" fill="#FFFFFF" />
    <ellipse cx="22.5" cy="39" rx="3" ry="1.8" fill="#F7A8B8" opacity="0.85" />
    <ellipse cx="41.5" cy="39" rx="3" ry="1.8" fill="#F7A8B8" opacity="0.85" />
    {/* Smile */}
    <path d="M29.5 40.5C31 42 33 42 34.5 40.5" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const ChibiMatchaDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Hair buns */}
    <circle cx="17" cy="20" r="6.5" fill="#7D9B76" stroke={STROKE} strokeWidth="2.2" />
    <circle cx="47" cy="20" r="6.5" fill="#7D9B76" stroke={STROKE} strokeWidth="2.2" />
    {/* Head */}
    <circle cx="32" cy="35" r="15" fill="#FFF3E6" stroke={STROKE} strokeWidth="2.3" />
    {/* Hair & bangs */}
    <path d="M17 31C18 20 24 16 32 16C40 16 46 20 47 31C42 26 37 25 32 27C27 25 22 26 17 31Z" fill="#8EAD86" stroke={STROKE} strokeWidth="2.1" strokeLinejoin="round" />
    {/* Eyes & Blush */}
    <circle cx="26.5" cy="35.5" r="2.2" fill={STROKE} />
    <circle cx="37.5" cy="35.5" r="2.2" fill={STROKE} />
    <circle cx="25.8" cy="34.7" r="0.8" fill="#FFFFFF" />
    <circle cx="36.8" cy="34.7" r="0.8" fill="#FFFFFF" />
    <ellipse cx="22.5" cy="39.5" rx="3" ry="1.8" fill="#F7B7C8" opacity="0.85" />
    <ellipse cx="41.5" cy="39.5" rx="3" ry="1.8" fill="#F7B7C8" opacity="0.85" />
    {/* Smile */}
    <path d="M29.5 41C31 42.5 33 42.5 34.5 41" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const ChibiBakeryDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Beret hat */}
    <path d="M17 24C17 15 24 12 32 12C40 12 47 15 47 24H17Z" fill="#E6C29F" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M32 12V8.5" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
    {/* Hair */}
    <path d="M16 34C16 25 22 21 32 21C42 21 48 25 48 34V47C48 49.5 45.5 51 43 51H21C18.5 51 16 49.5 16 47V34Z" fill="#A47551" stroke={STROKE} strokeWidth="2.2" />
    {/* Face */}
    <circle cx="32" cy="36" r="13.5" fill="#FFF3E6" stroke={STROKE} strokeWidth="2.2" />
    {/* Bangs */}
    <path d="M19 32C22 26 27 25 32 27C37 25 42 26 45 32C42 24 37 22 32 22C27 22 22 24 19 32Z" fill="#A47551" stroke={STROKE} strokeWidth="1.8" />
    {/* Eyes & Blush */}
    <circle cx="26.5" cy="36.5" r="2.1" fill={STROKE} />
    <circle cx="37.5" cy="36.5" r="2.1" fill={STROKE} />
    <ellipse cx="22.5" cy="40" rx="2.8" ry="1.7" fill="#F7B7C8" opacity="0.85" />
    <ellipse cx="41.5" cy="40" rx="2.8" ry="1.7" fill="#F7B7C8" opacity="0.85" />
    <path d="M29.8 41.5C31 43 33 43 34.2 41.5" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ChibiStarDoodle: React.FC<DoodleProps> = ({ className = '', size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {/* Hair */}
    <path d="M16 33C16 20 23 14 32 14C41 14 48 20 48 33V46C48 49 45.5 51 43 51H21C18.5 51 16 49 16 46V33Z" fill="#C7B8EA" stroke={STROKE} strokeWidth="2.2" />
    {/* Face */}
    <circle cx="32" cy="35" r="14" fill="#FFF3E6" stroke={STROKE} strokeWidth="2.2" />
    {/* Bangs */}
    <path d="M19 30C22 23 27 21 32 21C37 21 42 23 45 30C41 26 36.5 25 32 27C27.5 25 23 26 19 30Z" fill="#C7B8EA" stroke={STROKE} strokeWidth="1.9" />
    {/* Star clip */}
    <path d="M22 18L23.5 21L26.8 21.5L24.4 23.8L25 27L22 25.4L19 27L19.6 23.8L17.2 21.5L20.5 21L22 18Z" fill="#FDE293" stroke={STROKE} strokeWidth="1.5" strokeLinejoin="round" />
    {/* Eyes & Blush */}
    <circle cx="26.5" cy="35.5" r="2.1" fill={STROKE} />
    <circle cx="37.5" cy="35.5" r="2.1" fill={STROKE} />
    <circle cx="25.9" cy="34.7" r="0.8" fill="#FFFFFF" />
    <circle cx="36.9" cy="34.7" r="0.8" fill="#FFFFFF" />
    <ellipse cx="22.5" cy="39.5" rx="2.8" ry="1.7" fill="#F7B7C8" opacity="0.85" />
    <ellipse cx="41.5" cy="39.5" rx="2.8" ry="1.7" fill="#F7B7C8" opacity="0.85" />
    <path d="M29.8 41C31 42.3 33 42.3 34.2 41" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const KAWAII_AVATAR_OPTIONS: { id: AvatarId; labelId: string; labelEn: string }[] = [
  { id: 'chibi-sakura', labelId: 'Chibi Sakura', labelEn: 'Sakura Chibi' },
  { id: 'chibi-matcha', labelId: 'Chibi Matcha', labelEn: 'Matcha Chibi' },
  { id: 'chibi-bakery', labelId: 'Chibi Bakery', labelEn: 'Bakery Chibi' },
  { id: 'chibi-star', labelId: 'Chibi Bintang', labelEn: 'Starry Chibi' },
  { id: 'bear', labelId: 'Honey Bear', labelEn: 'Honey Bear' },
  { id: 'rabbit', labelId: 'Mochi Bunny', labelEn: 'Mochi Bunny' },
  { id: 'cat', labelId: 'Milk Cat', labelEn: 'Milk Cat' },
  { id: 'chick', labelId: 'Butter Chick', labelEn: 'Butter Chick' },
  { id: 'strawberry', labelId: 'Berry', labelEn: 'Berry' },
  { id: 'teacup', labelId: 'Teh Hangat', labelEn: 'Warm Tea' },
];

export const AvatarDoodle: React.FC<{ avatar: AvatarId; size?: number; className?: string }> = ({
  avatar,
  size = 40,
  className = '',
}) => {
  switch (avatar) {
    case 'chibi-sakura':
      return <ChibiSakuraDoodle size={size} className={className} />;
    case 'chibi-matcha':
      return <ChibiMatchaDoodle size={size} className={className} />;
    case 'chibi-bakery':
      return <ChibiBakeryDoodle size={size} className={className} />;
    case 'chibi-star':
      return <ChibiStarDoodle size={size} className={className} />;
    case 'bear':
      return <BearDoodle size={size} className={className} />;
    case 'rabbit':
      return <RabbitDoodle size={size} className={className} />;
    case 'cat':
      return <CatDoodle size={size} className={className} />;
    case 'chick':
      return <ChickDoodle size={size} className={className} />;
    case 'strawberry':
      return <StrawberryDoodle size={size} className={className} />;
    case 'teacup':
      return <TeacupDoodle size={size} className={className} />;
    default:
      return <BearDoodle size={size} className={className} />;
  }
};

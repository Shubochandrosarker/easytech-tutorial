'use client'

import { useRef, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TierBadge, RoleBadge } from '@/components/tier-badge'
import { toast } from 'sonner'
import {
  Camera,
  Check,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  Trash2,
} from 'lucide-react'
import { CoverHeader } from '@/components/profile/cover-header'
import {
  PROFILE_LIMITS,
  SOCIAL_KEYS,
  isSafeProfileUrl,
  type SocialKey,
  type SocialLinks,
} from '@/components/profile/profile-shared'

export interface EditableProfile {
  id: string
  name: string
  email: string
  image: string | null
  coverImage: string | null
  headline: string | null
  bio: string | null
  location: string | null
  website: string | null
  socials: SocialLinks
}

const SOCIAL_META: Record<SocialKey, { label: string; placeholder: string }> = {
  twitter: { label: 'X / Twitter', placeholder: 'https://x.com/username' },
  github: { label: 'GitHub', placeholder: 'https://github.com/username' },
  linkedin: { label: 'LinkedIn', placeholder: 'https://www.linkedin.com/in/username' },
  youtube: { label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
}

export function ProfileEditor({
  profile,
  tier,
  role,
}: {
  profile: EditableProfile
  tier: string
  role: string
}) {
  const [name] = useState(profile.name)
  const [image, setImage] = useState(profile.image || '')
  const [coverImage, setCoverImage] = useState(profile.coverImage || '')
  const [headline, setHeadline] = useState(profile.headline || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [location, setLocation] = useState(profile.location || '')
  const [website, setWebsite] = useState(profile.website || '')
  const [socials, setSocials] = useState<Record<SocialKey, string>>({
    twitter: profile.socials.twitter || '',
    github: profile.socials.github || '',
    linkedin: profile.socials.linkedin || '',
    youtube: profile.socials.youtube || '',
  })

  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [uploading, setUploading] = useState<'avatar' | 'cover' | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const dirty =
    image !== (profile.image || '') ||
    coverImage !== (profile.coverImage || '') ||
    headline !== (profile.headline || '') ||
    bio !== (profile.bio || '') ||
    location !== (profile.location || '') ||
    website !== (profile.website || '') ||
    SOCIAL_KEYS.some((k) => socials[k] !== (profile.socials[k] || ''))

  const urlError =
    (website && !isSafeProfileUrl(website)) ||
    SOCIAL_KEYS.some((k) => socials[k] && !isSafeProfileUrl(socials[k]))

  function patchBody(): Record<string, unknown> {
    return {
      image,
      coverImage,
      headline,
      bio,
      location,
      website,
      socials: Object.fromEntries(SOCIAL_KEYS.map((k) => [k, socials[k]])),
    }
  }

  // Persist everything the editor holds; every field is sent so the server
  // is the single source of truth after each save.
  async function save() {
    if (saving) return
    if (urlError) {
      toast.error('Links must start with http:// or https://')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patchBody()),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.message || data.error || 'Could not save your profile.')
        return
      }
      setJustSaved(true)
      toast.success('Profile saved')
      setTimeout(() => setJustSaved(false), 1400)
    } catch {
      toast.error('Network error — please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Uploads persist immediately (PATCH just that field) so a saved image is
  // never lost if the member closes the tab before hitting Save.
  async function upload(file: File, kind: 'avatar' | 'cover') {
    if (uploading) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error('Maximum size is 4 MB.')
      return
    }
    setUploading(kind)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('kind', kind)
      const res = await fetch('/api/profile/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        if (data.error === 'storage_not_configured') {
          toast.error('Image storage is not configured yet. Try again later.')
        } else {
          toast.error(data.message || data.error || 'Upload failed.')
        }
        return
      }
      const url = data.url as string
      const field = kind === 'avatar' ? 'image' : 'coverImage'
      const patchRes = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: url }),
      })
      if (!patchRes.ok) {
        toast.error('Uploaded, but could not attach it to your profile yet.')
      }
      if (kind === 'avatar') setImage(url)
      else setCoverImage(url)
      toast.success(kind === 'avatar' ? 'Avatar updated' : 'Cover updated')
    } catch {
      toast.error('Network error — please try again.')
    } finally {
      setUploading(null)
    }
  }

  async function removeImage(kind: 'avatar' | 'cover') {
    const field = kind === 'avatar' ? 'image' : 'coverImage'
    if (kind === 'avatar') setImage('')
    else setCoverImage('')
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: '' }),
    })
    if (!res.ok) toast.error('Could not remove the image — save again.')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Hero: cover + avatar */}
      <div className="jc-card jc-anim-fade-up overflow-hidden" style={{ animationDelay: '0ms' }}>
        <CoverHeader coverUrl={coverImage || null} alt={`${name}'s cover`} className="h-44 md:h-56">
          <div className="absolute right-3 top-3 flex gap-2">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) upload(file, 'cover')
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploading !== null}
              className="jc-chip cursor-pointer hover:text-[var(--jc-ink)] disabled:opacity-50"
            >
              {uploading === 'cover' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              {coverImage ? 'Change cover' : 'Add cover'}
            </button>
            {coverImage && (
              <button
                type="button"
                onClick={() => removeImage('cover')}
                disabled={uploading !== null}
                className="jc-chip cursor-pointer hover:text-[var(--jc-danger)] disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        </CoverHeader>

        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-12">
            <div className="group relative shrink-0">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) upload(file, 'avatar')
                  e.target.value = ''
                }}
              />
              <Avatar className="w-24 h-24 border-4 border-[var(--jc-bg)] shadow-xl">
                <AvatarImage src={image || undefined} alt={name} />
                <AvatarFallback className="bg-[var(--jc-accent-soft)] text-[var(--jc-accent-bright)] text-xl">
                  {(name || 'U').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploading !== null}
                aria-label="Change avatar"
                className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/60 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer disabled:opacity-50"
              >
                {uploading === 'avatar' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
                Upload
              </button>
            </div>
            <div className="pb-1 min-w-0 flex-1">
              <h1 className="text-xl md:text-2xl font-bold truncate">{name}</h1>
              <p className="text-sm text-[var(--jc-muted)] truncate">{profile.email}</p>
            </div>
            <div className="pb-1 flex gap-2">
              <TierBadge tier={tier} />
              <RoleBadge role={role} />
            </div>
          </div>
        </div>
      </div>

      {/* Editor + live preview */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="jc-card jc-anim-fade-up p-6 space-y-6" style={{ animationDelay: '80ms' }}>
          <div className="jc-field">
            <label className="jc-field-label" htmlFor="headline">Headline</label>
            <input
              id="headline"
              className="jc-field-input"
              maxLength={PROFILE_LIMITS.headline}
              placeholder="e.g. WordPress developer & SEO specialist"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
            <span className="jc-field-line" />
          </div>

          <div className="jc-field">
            <label className="jc-field-label" htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              rows={4}
              className="jc-field-input resize-none"
              maxLength={PROFILE_LIMITS.bio}
              placeholder="Tell the community what you build and what you are into…"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
            <span className="jc-field-line" />
            <div className="text-[11px] text-[var(--jc-faint)] mt-1 text-right">
              {bio.length}/{PROFILE_LIMITS.bio}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="jc-field">
              <label className="jc-field-label" htmlFor="location">Location</label>
              <input
                id="location"
                className="jc-field-input"
                maxLength={PROFILE_LIMITS.location}
                placeholder="e.g. Dhaka, Bangladesh"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <span className="jc-field-line" />
            </div>
            <div className="jc-field">
              <label className="jc-field-label" htmlFor="website">Website</label>
              <input
                id="website"
                type="url"
                className="jc-field-input"
                maxLength={PROFILE_LIMITS.website}
                placeholder="https://yoursite.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
              <span className="jc-field-line" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="jc-field-label">Social links</div>
            {SOCIAL_KEYS.map((key) => (
              <div key={key} className="jc-field">
                <label className="text-xs text-[var(--jc-muted)]" htmlFor={`social-${key}`}>
                  {SOCIAL_META[key].label}
                </label>
                <input
                  id={`social-${key}`}
                  type="url"
                  className="jc-field-input"
                  maxLength={PROFILE_LIMITS.socialUrl}
                  placeholder={SOCIAL_META[key].placeholder}
                  value={socials[key]}
                  onChange={(e) => setSocials((s) => ({ ...s, [key]: e.target.value }))}
                />
                <span className="jc-field-line" />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--jc-line)]">
            <span className="text-xs text-[var(--jc-muted)]">
              {dirty ? 'You have unsaved changes' : urlError ? 'Check your links' : 'All changes saved'}
            </span>
            <button
              type="button"
              onClick={save}
              disabled={saving || Boolean(urlError)}
              className={`jc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${
                justSaved ? 'jc-pulse-soft' : ''
              }`}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : justSaved ? (
                <Check className="w-4 h-4" />
              ) : null}
              {saving ? 'Saving…' : justSaved ? 'Saved' : 'Save profile'}
            </button>
          </div>
        </div>

        {/* Live preview — mirrors what /members/[id] renders */}
        <div
          className={`jc-card jc-anim-fade-up overflow-hidden lg:sticky lg:top-24 transition-shadow duration-500 ${
            justSaved ? 'shadow-[0_0_42px_-10px_var(--jc-accent-glow)]' : ''
          }`}
          style={{ animationDelay: '160ms' }}
        >
          <CoverHeader coverUrl={coverImage || null} alt="Preview cover" className="h-24" />
          <div className="px-5 pb-5">
            <div className="-mt-8 mb-3">
              <Avatar className="w-16 h-16 border-4 border-[var(--jc-bg)]">
                <AvatarImage src={image || undefined} alt={name} />
                <AvatarFallback className="bg-[var(--jc-accent-soft)] text-[var(--jc-accent-bright)]">
                  {(name || 'U').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold truncate">{name}</span>
              <TierBadge tier={tier} small />
            </div>
            <p className="text-sm mt-1 line-clamp-2 min-h-[2.5rem]">
              {headline || <span className="text-[var(--jc-faint)]">—</span>}
            </p>
            {bio && <p className="text-xs text-[var(--jc-muted)] mt-2 line-clamp-3">{bio}</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              {location && (
                <span className="jc-chip">
                  <MapPin className="w-3 h-3" />
                  {location}
                </span>
              )}
              {website && (
                <a href={website} target="_blank" rel="noopener noreferrer" className="jc-chip hover:text-[var(--jc-ink)]">
                  <Globe className="w-3 h-3" />
                  Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getBackend, isMockMode } from '../../lib/backend'
import type { AuthUser, Station } from '../../lib/backend/types'
import { useStations } from '../public-board/useStations'
import { PinGate } from './PinGate'
import { StaffLogin } from './StaffLogin'
import { StaffShell } from './StaffShell'
import { StationPicker } from './StationPicker'
import { StockEditor } from './StockEditor'

type Step = 'login' | 'picker' | 'pin' | 'editor'

interface Session {
  station: Station
  pin: string
}

export function StaffPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const preselectedId = searchParams.get('station')
  const { data: stations } = useStations()

  const [user, setUser] = useState<AuthUser | null>(null)
  const [step, setStep] = useState<Step>('login')
  const [pendingStation, setPendingStation] = useState<Station | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const mock = isMockMode()

  // Petugas (role 'staff') dapat memperbarui stok di SEMUA SPBU aktif —
  // akun petugas sering bertugas lintas shift/lokasi, dan setiap SPBU
  // dilindungi PIN-nya sendiri. Menambah/menghapus/mengubah data SPBU
  // tetap hanya di panel admin.
  const managed = user ? (stations?.filter((item) => item.is_active) ?? []) : []

  const preselectedStation =
    preselectedId && user && !session && !pendingStation && step === 'picker'
      ? (managed.find((item) => item.id === preselectedId) ?? null)
      : null

  const activePendingStation = pendingStation ?? preselectedStation
  const activeStep: Step = step === 'picker' && preselectedStation ? 'pin' : step

  function clearStationQueryParam() {
    if (searchParams.has('station')) {
      const next = new URLSearchParams(searchParams)
      next.delete('station')
      setSearchParams(next, { replace: true })
    }
  }

  function selectStation(station: Station) {
    setPendingStation(station)
    setStep('pin')
  }

  function handleVerified(pin: string) {
    if (!activePendingStation) {
      setStep('picker')
      return
    }
    setPendingStation(activePendingStation)
    setSession({ station: activePendingStation, pin })
    setStep('editor')
  }

  function handleSignOut() {
    clearStationQueryParam()
    setSession(null)
    setPendingStation(null)
    setStep('picker')
  }

  function handleSwitchAccount() {
    void getBackend().logout()
    setUser(null)
    setSession(null)
    setPendingStation(null)
    setStep('login')
  }

  function backToPicker() {
    clearStationQueryParam()
    setPendingStation(null)
    setStep('picker')
  }

  function handlePinChanged(newPin: string) {
    setSession((prev) => (prev ? { ...prev, pin: newPin } : prev))
  }

  if (!user) {
    return (
      <StaffShell step="login">
        <StaffLogin
          onLogin={(account) => {
            setUser(account)
            setStep('picker')
          }}
        />
      </StaffShell>
    )
  }

  return (
    <StaffShell step={activeStep} user={user} onLogout={handleSwitchAccount}>
      <div className="staff-layout">
        {mock && activeStep === 'picker' && (
          <div style={{ maxWidth: 720, width: '100%', margin: '0 auto' }}>
            <span className="meta-chip">Mode demo · PIN SPBU: 1111</span>
          </div>
        )}

        {activeStep === 'pin' && activePendingStation ? (
          <PinGate
            station={activePendingStation}
            onVerified={handleVerified}
            onBack={backToPicker}
          />
        ) : activeStep === 'editor' && session ? (
          <StockEditor
            station={session.station}
            pin={session.pin}
            onPinChanged={handlePinChanged}
            onSignOut={handleSignOut}
          />
        ) : (
          <StationPicker
            stations={managed}
            user={user}
            onSelect={selectStation}
            onSwitchAccount={handleSwitchAccount}
          />
        )}
      </div>
    </StaffShell>
  )
}

import { useState } from 'react'
import Modal from '../Modal/Modal.jsx'
import Button from '../Button/Button.jsx'
import { AlertTriangle } from 'lucide-react'
import './ConfirmationDialog.css'

// Confirmation for destructive actions (delete account, decline order…).
export default function ConfirmationDialog({ open, title, message, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="confirm-dialog">
        {danger && <AlertTriangle size={22} className="confirm-dialog__icon" />}
        <p>{message}</p>
        <div className="row confirm-dialog__actions">
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  )
}

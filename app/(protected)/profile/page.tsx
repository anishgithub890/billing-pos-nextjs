'use client'

import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { InputWithLabel } from '@/components/ui/input-with-label'
import { toast } from 'sonner'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    name: user?.data.name || '',
    company: user?.data.cmpName || '',
    username: user?.data.user || '',
  })

  const handleSave = () => {
    // In a real application, you would make an API call to update the profile
    toast.success('Profile updated successfully')
    setIsEditing(false)
  }

  const handleCancel = () => {
    setProfileData({
      name: user?.data.name || '',
      company: user?.data.cmpName || '',
      username: user?.data.user || '',
    })
    setIsEditing(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <InputWithLabel
              label="Full Name"
              value={profileData.name}
              onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
              disabled={!isEditing}
            />
          </div>
          
          <div>
            <InputWithLabel
              label="Company Name"
              value={profileData.company}
              onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
              disabled={!isEditing}
            />
          </div>
          
          <div>
            <InputWithLabel
              label="Username"
              value={profileData.username}
              disabled
              className="bg-gray-100"
            />
          </div>
          
          <div>
            <InputWithLabel
              label="Company Start Date"
              value={user?.data.start ? new Date(user.data.start).toLocaleDateString() : ''}
              disabled
              className="bg-gray-100"
            />
          </div>
        </div>

        {isEditing && (
          <div className="flex justify-end space-x-4 mt-6">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        )}
      </div>

      {/* Permissions Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Permissions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-medium text-gray-700">System Access</h3>
            <div className="space-y-1">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.DASHBOARD || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Dashboard Access</span>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.ITEMCREATION || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Item Creation</span>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.CHANGERATE || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Change Rate</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-gray-700">Payment & Credit</h3>
            <div className="space-y-1">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.ISCREDIT || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Credit Sales</span>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.CREDITENTRY || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Credit Entry</span>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.CURREDIT || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Current Credit</span>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={user?.permission.PREVEDIT || false}
                  disabled
                  className="rounded mr-2"
                />
                <span className="text-sm text-gray-600">Previous Edit</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Account Actions</h2>
        <div className="space-y-4">
          <Button
            variant="outline"
            onClick={() => {
              if (confirm('Are you sure you want to logout?')) {
                logout()
              }
            }}
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}

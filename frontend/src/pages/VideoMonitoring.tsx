/* src/pages/VideoMonitoring.tsx - Video monitoring page */
import React, { useState, useEffect } from "react"
import { useAuth } from "../auth/AuthContext"

export default function VideoMonitoring() {
  const { user } = useAuth()
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In production, fetch from API
    const demoVideos = [
      {
        id: "1",
        filename: "session-2024-01-15.mp4",
        status: "processed",
        duration: "00:12:34",
        uploaded: "Jan 15, 2024",
      },
      {
        id: "2",
        filename: "attendance-2024-01-20.mp4",
        status: "processing",
        duration: "00:08:56",
        uploaded: "Jan 20, 2024",
      },
    ]
    setVideos(demoVideos)
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-navbar">
        <div className="flex h-full items-center justify-center p-4">
          <span className="text-foreground">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <nav className="bg-navbar min-h-screen">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-foreground">
            Video Monitoring
          </h1>
        </div>
      </nav>

      <main className="p-6">
        <div className="mb-6">
          <button
            className="btn-primary mb-3"
            onClick={() => document.getElementById("file-input")?.click()}
          >
            Upload Video
          </button>
          <input
            type="file"
            id="file-input"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files[0]) {
                alert(`Selected: ${e.target.files[0].name}`)
              }
            }}
          />
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <span>Loading videos...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-card p-4 rounded-xl border border-border d-flex flex-col h-full"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-medium text-foreground">
                    {video.filename}
                  </span>
                  <span className="text-sm text-muted">
                    {video.duration}
                  </span>
                </div>
                <p className="text-xs text-muted/60 mb-2">
                  Uploaded: {video.uploaded}
                </p>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    video.status === "processed"
                      ? "bg-success text-success"
                      : video.status === "processing"
                        ? "bg-warning text-muted"
                        : "bg-muted text-muted"
                  }`}
                >
                  {video.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
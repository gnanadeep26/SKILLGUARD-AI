"""
AI processing pipeline for SKILLGUARD AI.

Handles video upload, frame extraction, person detection, 
tracking, and attendance calculation.
"""

import os
import asyncio
import tempfile
from typing import Optional, Dict, Any, List
from pathlib import Path\n\nfrom backend.ai.detector import PersonDetector, FrameExtractor, AttendanceCalculator


class VideoProcessingPipeline:
    """Complete video processing pipeline."""
    
    def __init__(
        self,
        detector: Optional[PersonDetector] = None,
        extractor: Optional[FrameExtractor] = None,
        calculator: Optional[AttendanceCalculator] = None,
    ):
        self.detector = detector or PersonDetector()
        self.extractor = extractor or FrameExtractor()
        self.calculator = calculator or AttendanceCalculator()
        
        self.jobs: Dict[str, Dict] = {}
    
    async def process_video(
        self,
        video_path: str,
        training_centre_id: int,
        course_id: int,
    ) -> Dict[str, Any]:
        """
        Process a video through the full pipeline.
        
        Args:
            video_path: Path to uploaded video
            training_centre_id: Training centre ID
            course_id: Course ID
            
        Returns:
            Processing results dictionary
        """
        job_id = os.path.basename(video_path)
        self.jobs[job_id] = {
            "status": "processing",
            "progress": 0,
            "message": "Starting video processing pipeline",
        }
        
        try:
            # Step 1: Extract frames
            self.jobs[job_id]["message"] = "Extracting frames from video"
            self.jobs[job_id]["progress"] = 10
            
            frames = self.extractor.extract_frames(video_path)
            
            if not frames:
                raise ValueError("No frames extracted from video")
            
            # Step 2: Detect persons in frames
            self.jobs[job_id]["message"] = "Detecting persons in frames"
            self.jobs[job_id]["progress"] = 30
            
            detections_per_frame = []
            for i, frame in enumerate(frames):
                detections = self.detector.detect(frame)
                detections_per_frame.append(detections)
                
                # Update progress
                if i % 10 == 0:
                    progress = 30 + int((i / len(frames)) * 40)
                    self.jobs[job_id]["progress"] = min(progress, 70)
                    self.jobs[job_id]["message"] = f"Processing frame {i+1}/{len(frames)}"
            
            # Step 3: Calculate attendance
            self.jobs[job_id]["message"] = "Calculating attendance metrics"
            self.jobs[job_id]["progress"] = 70
            
            video_duration = len(frames) / 30.0  # Assume 30fps
            attendance_results = self.calculator.calculate_attendance(
                detections_per_frame, 
                video_duration, 
                30.0
            )
            
            # Step 4: Compile results
            self.jobs[job_id]["message"] = "Processing complete"
            self.jobs[job_id]["progress"] = 100
            
            results = {
                "status": "completed",
                "job_id": job_id,
                "frames_analyzed": len(frames),
                "attendance": attendance_results,
                "detection_summary": {
                    "total_detections": attendance_results["total_detections"],
                    "average_confidence": attendance_results["average_detection_confidence"],
                },
                "presence_estimate": attendance_results["presence_estimate"],
                "discrepancy": None,  # Will be calculated later
            }
            
            self.jobs[job_id]["status"] = "completed"
            return results
            
        except Exception as e:
            self.jobs[job_id]["status"] = "failed"
            self.jobs[job_id]["message"] = f"Processing failed: {str(e)}"
            return {
                "status": "failed",
                "job_id": job_id,
                "error": str(e),
            }
    
    def get_job_status(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Get processing status for a job."""
        return self.jobs.get(job_id)
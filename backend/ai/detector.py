"""
AI and Computer Vision module for SKILLGUARD AI.

Person detection and anonymous tracking using Ultralytics YOLO.
No facial recognition implemented.
"""

import os
import logging
import cv2
import numpy as np
from typing import List, Dict, Optional, Tuple
from pathlib import Path


logger = logging.getLogger(__name__)


class PersonDetector:
    """YOLO-based person detection for training centre monitoring."""
    
    def __init__(
        self, 
        model_path: str = "weights/best.pt",
        confidence_threshold: float = 0.5,
        iou_threshold: float = 0.45
    ):
        """
        Initialize the person detector.
        
        Args:
            model_path: Path to YOLO model weights
            confidence_threshold: Minimum confidence for detections
            iou_threshold: IoU threshold for NMS
        """
        self.confidence_threshold = confidence_threshold
        self.iou_threshold = iou_threshold
        
        # Try to load YOLO model
        self.model = None
        self.model_path = model_path
        
        if os.path.exists(model_path):
            try:
                from ultralytics import YOLO
                self.model = YOLO(model_path)
                logger.info("YOLO model loaded from %s", model_path)
            except ImportError:
                logger.warning("Ultralytics not available; using demonstration mode")
        else:
            logger.info("Model weights not found at %s; using demonstration mode", model_path)
    
    def detect(self, frame: np.ndarray) -> List[Dict]:
        """
        Detect persons in a frame.
        
        Args:
            frame: OpenCV image array
            
        Returns:
            List of detection dictionaries with bounding boxes and confidence
        """
        if self.model is not None:
            # Actual YOLO inference
            results = self.model(frame, conf=self.confidence_threshold, verbose=False)
            
            detections = []
            for result in results:
                boxes = result.boxes
                for box in boxes:
                    # YOLO class 0 is person
                    if int(box.cls[0]) == 0:  # person class
                        x1, y1, x2, y2 = box.xyxy[0].tolist()
                        confidence = float(box.conf[0])
                        
                        detections.append({
                            "bbox": [float(x1), float(y1), float(x2), float(y2)],
                            "confidence": confidence,
                            "track_id": getattr(box, 'track_id', None),
                        })
            
            return detections
        else:
            # Demonstration mode - return mock detections
            return self._demo_detections(frame)
    
    def _demo_detections(self, frame: np.ndarray) -> List[Dict]:
        """
        Generate demonstration detections when model is unavailable.
        
        Returns clearly labelled demonstration results.
        """
        h, w = frame.shape[:2]
        n_detections = min(3, max(1, int(w * h / 100000)))  # Scale with frame size
        
        detections = []
        for i in range(n_detections):
            # Random bounding boxes
            x1 = np.random.randint(0, w // 4)
            y1 = np.random.randint(0, h // 4)
            x2 = np.random.randint(x1 + 50, w // 2)
            y2 = np.random.randint(y1 + 50, h // 2)
            
            confidence = round(np.random.uniform(0.5, 0.95), 2)
            
            detections.append({
                "bbox": [float(x1), float(y1), float(x2), float(y2)],
                "confidence": confidence,
                "track_id": i,
                "demo": True,
                "note": "Demonstration result - actual YOLO model not available",
            })
        
        return detections
    
    def track_person(self, frame: np.ndarray, prev_tracks: List[Dict]) -> List[Dict]:
        """
        Track persons across frames using simple centroid tracking.
        
        Args:
            frame: Current frame
            prev_tracks: Previous tracking data
            
        Returns:
            Updated tracking information
        """
        if self.model is not None:
            # Use YOLO tracking
            results = self.model.track(
                frame, 
                conf=self.confidence_threshold, 
                iou=self.iou_threshold,
                persist=True,
                verbose=False
            )
            
            tracks = []
            if results[0].boxes.ids is not None:
                boxes = results[0].boxes
                track_ids = boxes.ids.cpu().numpy().tolist()
                
                for i, box in enumerate(boxes):
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    track_id = track_ids[i]
                    
                    tracks.append({
                        "track_id": int(track_id),
                        "bbox": [float(x1), float(y1), float(x2), float(y2)],
                        "confidence": float(box.conf[i]),
                    })
            
            return tracks
        else:
            # Simple demo tracking
            return self._demo_tracking(frame, prev_tracks)
    
    def _demo_tracking(self, frame: np.ndarray, prev_tracks: List[Dict]) -> List[Dict]:
        """Demo tracking when YOLO is unavailable."""
        h, w = frame.shape[:2]
        tracks = []
        
        # Process previous tracks
        for track in prev_tracks or []:
            track_id = track.get("track_id")
            old_bbox = track.get("bbox", [0, 0, 0, 0])
            
            # Simple movement simulation
            new_x1 = max(0, old_bbox[0] + np.random.randint(-5, 5))
            new_y1 = max(0, old_bbox[1] + np.random.randint(-5, 5))
            new_x2 = min(w, old_bbox[2] + np.random.randint(-5, 5))
            new_y2 = min(h, old_bbox[3] + np.random.randint(-5, 5))
            
            tracks.append({
                "track_id": track_id,
                "bbox": [float(new_x1), float(new_y1), float(new_x2), float(new_y2)],
                "confidence": track.get("confidence", 0.5),
                "demo": True,
            })
        
        # Add new detections
        detections = self.detect(frame)
        for detection in detections:
            existing_ids = [t["track_id"] for t in tracks]
            if detection["track_id"] not in existing_ids:
                tracks.append({
                    "track_id": detection["track_id"],
                    "bbox": detection["bbox"],
                    "confidence": detection["confidence"],
                    "demo": True,
                })
        
        return tracks


class FrameExtractor:
    """Extract frames from uploaded videos."""
    
    @staticmethod
    def extract_frames(
        video_path: str, 
        every_n_frames: int = 5,
        max_frames: int = 100
    ) -> List[np.ndarray]:
        """
        Extract frames from a video file.
        
        Args:
            video_path: Path to video file
            every_n_frames: Extract every Nth frame
            max_frames: Maximum number of frames to extract
            
        Returns:
            List of frame arrays (RGB format)
        """
        frames = []
        cap = cv2.VideoCapture(video_path)
        
        if not cap.isOpened():
            raise ValueError(f"Cannot open video: {video_path}")
        
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS)
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        frame_count = 0
        extracted = 0
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            if frame_count % every_n_frames == 0 and extracted < max_frames:
                # Convert BGR to RGB
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frames.append(frame_rgb)
                extracted += 1
            
            frame_count += 1
            if extracted >= max_frames:
                break
        
        cap.release()
        return frames


class AttendanceCalculator:
    """Calculate attendance from detection results."""
    
    @staticmethod
    def calculate_attendance(
        detections_per_frame: List[List[Dict]],
        video_duration: float,
        frame_rate: float
    ) -> Dict:
        """
        Calculate aggregate attendance from frame-by-frame detections.
        
        Args:
            detections_per_frame: List of detection lists per frame
            video_duration: Total video duration in seconds
            frame_rate: Video frame rate
            
        Returns:
            Attendance calculation results
        """
        total_frames = len(detections_per_frame)
        total_person_detections = sum(
            len(dets) for dets in detections_per_frame
        )
        
        # Average persons per frame
        avg_persons_per_frame = (
            total_person_detections / total_frames if total_frames > 0 else 0
        )
        
        # Estimate unique persons using tracking
        # Simple approach: max persons detected in any single frame
        max_persons_in_frame = max(
            (len(dets) for dets in detections_per_frame), 
            default=0
        )
        
        # Presence estimation
        # Assuming video covers a training session
        presence_estimate = round(min(avg_persons_per_frame * 0.8, max_persons_in_frame), 2)
        
        # Confidence aggregation
        all_confidences = []
        for dets in detections_per_frame:
            for det in dets:
                if "confidence" in det:
                    all_confidences.append(det["confidence"])
        
        avg_confidence = (
            round(sum(all_confidences) / len(all_confidences), 2) 
            if all_confidences else 0
        )
        
        return {
            "total_frames_analyzed": total_frames,
            "average_persons_per_frame": round(avg_persons_per_frame, 2),
            "max_persons_in_single_frame": max_persons_in_frame,
            "presence_estimate": presence_estimate,
            "average_detection_confidence": avg_confidence,
            "total_detections": total_person_detections,
            "video_duration_seconds": round(video_duration, 2),
            "processing_rate": round(total_frames / video_duration, 2) if video_duration > 0 else 0,
        }
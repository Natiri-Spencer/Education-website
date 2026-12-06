from pathlib import Path
from tempfile import TemporaryDirectory

from django.test import TestCase, override_settings
from django.urls import reverse


class FertilizationLessonTests(TestCase):
    def test_reproductive_lessons_live_in_grade_seven_strand(self):
        for system, video, audio in (
            ('female', 'female-reproductive-system-grade7-5min.mp4', 'narration.wav'),
            ('male', 'male-reproductive-system-grade7-human-anatomy-5min.mp4', 'narration.mp3'),
        ):
            url = reverse(f'educations:{system}_system_lesson')
            self.assertContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 7})), url)
            for grade in (8, 9):
                self.assertNotContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': grade})), url)
            response = self.client.get(url)
            for kind in ('video', 'audio', 'captions', 'poster'):
                self.assertContains(response, reverse(f'educations:{system}_system_asset', kwargs={'kind': kind}))
            self.assertContains(response, 'Read the lesson transcript')
            if system == 'male':
                self.assertContains(response, 'CC BY-SA 4.0')
            with TemporaryDirectory() as temporary, override_settings(BASE_DIR=Path(temporary)):
                folder = Path(temporary) / 'exports' / f'{system}-reproductive-system'
                folder.mkdir(parents=True)
                for kind, filename in [('video', video), ('audio', audio)]:
                    (folder / filename).write_bytes(b'0123456789')
                    response = self.client.get(reverse(f'educations:{system}_system_asset', kwargs={'kind': kind}), HTTP_RANGE='bytes=2-5')
                    self.assertEqual(response.status_code, 206)
                    self.assertEqual(b''.join(response.streaming_content), b'2345')

    def test_moving_reproductive_uploads_keeps_records_without_duplicate_players(self):
        from .models import Grade, Subject, VideoResource
        grade = Grade.objects.create(name='Grade 7')
        subject = Subject.objects.create(name='Integrated Science', grade=grade)
        for title, filename in (
            ('Female Reproductive System', 'female-reproductive-system-grade7-5min.mp4'),
            ('Male Reproductive System', 'male-reproductive-system-grade7-human-anatomy-5min.mp4'),
            ('Other science lesson', 'other-science.mp4'),
        ):
            VideoResource.objects.create(subject=subject, title=title, video_file='videos/' + filename)
        response = self.client.get(reverse('educations:subject_resources', args=[subject.pk]))
        for system in ('female', 'male'):
            self.assertContains(response, reverse(f'educations:{system}_system_lesson'))
            self.assertNotContains(response, f'/media/videos/{system}-reproductive-system-grade7-')
        other = VideoResource.objects.get(title='Other science lesson')
        self.assertContains(response, reverse('educations:uploaded_video_asset', args=[other.pk]))
        self.assertEqual(VideoResource.objects.filter(subject=subject).count(), 3)

    def test_adolescence_lesson_grade_placement_and_playback(self):
        url = reverse('educations:adolescence_lesson')
        self.assertContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 7})), url)
        for grade in (8, 9):
            self.assertNotContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': grade})), url)
        response = self.client.get(url)
        for kind in ('video', 'audio', 'captions', 'poster'):
            self.assertContains(response, reverse('educations:adolescence_asset', kwargs={'kind': kind}))
        self.assertContains(response, 'Read the lesson transcript')
        with TemporaryDirectory() as temporary, override_settings(BASE_DIR=Path(temporary)):
            folder = Path(temporary) / 'exports' / 'adolescence'
            folder.mkdir(parents=True)
            (folder / 'adolescence-grade7-5min.mp4').write_bytes(b'adolescence-video')
            response = self.client.get(reverse('educations:adolescence_asset', kwargs={'kind': 'video'}), HTTP_RANGE='bytes=0-10')
            self.assertEqual(response.status_code, 206)
            self.assertEqual(b''.join(response.streaming_content), b'adolescence')

    def test_pregnancy_lesson_is_available_in_grade_seven(self):
        url = reverse('educations:pregnancy_lesson')
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 7}))
        self.assertContains(response, url)
        for grade in (8, 9):
            self.assertNotContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': grade})), url)
        response = self.client.get(url)
        for kind in ('video', 'audio', 'captions', 'poster'):
            self.assertContains(response, reverse('educations:pregnancy_asset', kwargs={'kind': kind}))
        self.assertContains(response, 'Read the lesson transcript')
        with TemporaryDirectory() as temporary, override_settings(BASE_DIR=Path(temporary)):
            folder = Path(temporary) / 'exports' / 'pregnancy'
            folder.mkdir(parents=True)
            (folder / 'pregnancy-grade7-5min.mp4').write_bytes(b'pregnancy-video')
            response = self.client.get(reverse('educations:pregnancy_asset', kwargs={'kind': 'video'}), HTTP_RANGE='bytes=0-8')
            self.assertEqual(response.status_code, 206)
            self.assertEqual(b''.join(response.streaming_content), b'pregnancy')

    def test_subject_resources_groups_lesson_under_strand(self):
        from .models import Grade, Subject
        grade = Grade.objects.create(name='Grade 7')
        subject = Subject.objects.create(name='Integrated Science', grade=grade)
        response = self.client.get(reverse('educations:subject_resources', args=[subject.pk]))
        self.assertContains(response, 'id="living-things-environment-heading"')
        self.assertContains(response, reverse('educations:fertilization_lesson'))
        self.assertContains(response, reverse('educations:pregnancy_lesson'))
        self.assertContains(response, reverse('educations:adolescence_lesson'))
        subject.name = 'Mathematics'
        subject.save()
        response = self.client.get(reverse('educations:subject_resources', args=[subject.pk]))
        self.assertNotContains(response, reverse('educations:fertilization_lesson'))

    def test_grade_seven_links_to_lesson_in_strand(self):
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 7}))
        self.assertContains(response, 'id="living-things-environment-heading"')
        self.assertContains(response, reverse('educations:fertilization_lesson'))
        for grade in (8, 9):
            response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': grade}))
            self.assertNotContains(response, reverse('educations:fertilization_lesson'))

    def test_lesson_includes_playback_and_transcript(self):
        response = self.client.get(reverse('educations:fertilization_lesson'))
        for kind in ('video', 'audio', 'captions', 'poster'):
            self.assertContains(response, reverse('educations:fertilization_asset', kwargs={'kind': kind}))
        self.assertContains(response, 'Read the lesson transcript')

    def test_media_playback_seeking_and_download(self):
        with TemporaryDirectory() as temporary, override_settings(BASE_DIR=Path(temporary)):
            folder = Path(temporary) / 'exports' / 'fertilization'
            folder.mkdir(parents=True)
            (folder / 'narration.mp3').write_bytes(b'0123456789')
            url = reverse('educations:fertilization_asset', kwargs={'kind': 'audio'})
            response = self.client.get(url + '?download=1')
            self.assertEqual(b''.join(response.streaming_content), b'0123456789')
            self.assertIn('attachment', response['Content-Disposition'])
            for requested, expected, content_range in (
                ('bytes=2-5', b'2345', 'bytes 2-5/10'),
                ('bytes=-3', b'789', 'bytes 7-9/10'),
                ('bytes=8-', b'89', 'bytes 8-9/10'),
            ):
                response = self.client.get(url, HTTP_RANGE=requested)
                self.assertEqual(response.status_code, 206)
                self.assertEqual(response['Content-Range'], content_range)
                self.assertEqual(b''.join(response.streaming_content), expected)
            for requested in ('bytes=12-', 'bytes=5-2', 'bytes=-', 'bytes=0-1,3-4', 'bytes=' + '9' * 5000 + '-'):
                self.assertEqual(self.client.get(url, HTTP_RANGE=requested).status_code, 416)
            response = self.client.head(url)
            self.assertEqual(response.status_code, 200)
            response.close()
            self.assertEqual(self.client.post(url).status_code, 405)
            self.assertEqual(self.client.get(reverse('educations:fertilization_asset', kwargs={'kind': 'video'})).status_code, 404)
            self.assertEqual(self.client.get(reverse('educations:fertilization_asset', kwargs={'kind': 'unknown'})).status_code, 404)

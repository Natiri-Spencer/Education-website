from django.test import TestCase, override_settings
from django.urls import reverse


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class MicroscopeAssemblyVideoTests(TestCase):
    def test_video_card_is_in_grade_seven_scientific_investigation(self):
        lesson = reverse('educations:microscope_assembly_lesson')
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 7}))
        self.assertContains(response, lesson)
        investigation = response.content.decode().split('id="investigation-heading"', 1)[1].split('</section>', 1)[0]
        self.assertIn(lesson, investigation)
        for grade in (8, 9):
            self.assertNotContains(self.client.get(reverse('virtual_labs_grade', kwargs={'grade': grade})), lesson)
        self.assertContains(self.client.get(reverse('educations:microscope_lab')), lesson)

    def test_lesson_has_video_captions_transcript_and_link_to_practice(self):
        response = self.client.get(reverse('educations:microscope_assembly_lesson'))
        for kind in ('video', 'captions', 'poster'):
            self.assertContains(response, reverse('educations:microscope_assembly_asset', kwargs={'kind': kind}))
        self.assertContains(response, 'Read the lesson transcript')
        self.assertContains(response, '12. Add the light')
        self.assertContains(response, reverse('educations:microscope_lab'))
        self.assertContains(response, 'label="English" default')

    def test_generated_video_supports_seeking_and_captions_are_available(self):
        video = reverse('educations:microscope_assembly_asset', kwargs={'kind': 'video'})
        response = self.client.get(video, HTTP_RANGE='bytes=0-31')
        self.assertEqual(response.status_code, 206)
        self.assertEqual(response['Content-Type'], 'video/mp4')
        self.assertEqual(response['Accept-Ranges'], 'bytes')
        self.assertEqual(len(b''.join(response.streaming_content)), 32)
        response.close()
        captions = self.client.get(reverse('educations:microscope_assembly_asset', kwargs={'kind': 'captions'}))
        self.assertTrue(b''.join(captions.streaming_content).startswith(b'WEBVTT'))
        captions.close()
        poster = self.client.head(reverse('educations:microscope_assembly_asset', kwargs={'kind': 'poster'}))
        self.assertEqual(poster.status_code, 200)
        self.assertEqual(poster['Content-Type'], 'image/png')
        poster.close()
        download = self.client.get(video + '?download=1')
        self.assertEqual(download.status_code, 200)
        self.assertIn('attachment', download['Content-Disposition'])
        download.close()
        self.assertEqual(self.client.get(reverse('educations:microscope_assembly_asset', kwargs={'kind': 'unknown'})).status_code, 404)

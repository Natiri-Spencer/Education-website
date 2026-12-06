from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import Grade, Subject, VideoResource


@override_settings(PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher'])
class VideoDownloadPermissionTests(TestCase):
    lessons = (
        ('microscope_assembly', 'microscope', 'microscope-assembly-grade7.mp4'),
        ('fertilization', 'fertilization', 'fertilization-grade7-5min.mp4'),
        ('pregnancy', 'pregnancy', 'pregnancy-grade7-5min.mp4'),
        ('adolescence', 'adolescence', 'adolescence-grade7-5min.mp4'),
        ('female_system', 'female-reproductive-system', 'female-reproductive-system-grade7-5min.mp4'),
        ('male_system', 'male-reproductive-system', 'male-reproductive-system-grade7-human-anatomy-5min.mp4'),
    )

    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        settings_override = override_settings(BASE_DIR=self.root, MEDIA_ROOT=self.root / 'media')
        settings_override.enable()
        self.addCleanup(settings_override.disable)
        self.urls = []
        for route, folder, filename in self.lessons:
            target = self.root / 'exports' / folder / filename
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(b'0123456789')
            self.urls.append(reverse(f'educations:{route}_asset', kwargs={'kind': 'video'}))
        for kind, extension in (('video', 'mp4'), ('webm', 'webm')):
            target = self.root / 'educations/static/educations/videos' / f'diffusion-cold-water-30s.{extension}'
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(b'0123456789')
            self.urls.append(reverse('educations:diffusion_asset', kwargs={'kind': kind}))
        grade = Grade.objects.create(name='Grade 8')
        self.subject = Subject.objects.create(name='Integrated Science', grade=grade)
        self.upload = VideoResource.objects.create(subject=self.subject, title='Copied lab video', video_file='videos/lab-copy.mp4')
        target = self.root / 'media/videos/lab-copy.mp4'
        target.parent.mkdir(parents=True)
        target.write_bytes(b'0123456789')
        self.urls.append(reverse('educations:uploaded_video_asset', args=[self.upload.pk]))
        self.learner = get_user_model().objects.create_user('learner')
        self.parent = get_user_model().objects.create_user('parent')
        self.admin = get_user_model().objects.create_user('administrator', is_staff=True)

    def test_guests_learners_and_parents_cannot_download_even_with_range_or_head(self):
        for user in (None, self.learner, self.parent):
            self.client.logout()
            if user:
                self.client.force_login(user)
            for url in self.urls:
                for method, headers in (('get', {}), ('get', {'HTTP_RANGE': 'bytes=0-3'}), ('head', {})):
                    with self.subTest(user=user, url=url, method=method, headers=headers):
                        response = getattr(self.client, method)(url + '?download=1', **headers)
                        self.assertEqual(response.status_code, 403)
                        self.assertIn('no-store', response['Cache-Control'])
                        self.assertIn('Cookie', response['Vary'])

    def test_every_role_can_still_play_and_seek(self):
        for user in (None, self.learner, self.parent, self.admin):
            self.client.logout()
            if user:
                self.client.force_login(user)
            for url in self.urls:
                response = self.client.get(url, HTTP_RANGE='bytes=2-5')
                self.assertEqual(response.status_code, 206)
                self.assertEqual(b''.join(response.streaming_content), b'2345')
                self.assertIn('inline', response['Content-Disposition'])
                response.close()

    def test_admin_downloads_and_resumed_downloads_are_attachments(self):
        self.client.force_login(self.admin)
        for url in self.urls:
            for headers, status, data in (({}, 200, b'0123456789'), ({'HTTP_RANGE': 'bytes=2-5'}, 206, b'2345')):
                response = self.client.get(url + '?download=1', **headers)
                self.assertEqual(response.status_code, status)
                self.assertEqual(b''.join(response.streaming_content), data)
                self.assertIn('attachment', response['Content-Disposition'])
                self.assertIn('no-store', response['Cache-Control'])
                self.assertIn('Cookie', response['Vary'])
                response.close()

    def test_inactive_admin_and_alternate_download_flags_are_denied(self):
        self.admin.is_active = False
        self.admin.save()
        self.client.force_login(self.admin)
        for flag in ('download', 'download=0', 'download=true', 'download=1&download=0'):
            self.assertEqual(self.client.get(self.urls[0] + '?' + flag).status_code, 403)

    def test_download_controls_are_only_rendered_for_admins(self):
        pages = [(reverse(f'educations:{route}_lesson'), reverse(f'educations:{route}_asset', kwargs={'kind': 'video'})) for route, _, _ in self.lessons]
        uploaded = reverse('educations:uploaded_video_asset', args=[self.upload.pk])
        pages += [(reverse('virtual_labs_grade', kwargs={'grade': 8}), reverse('educations:diffusion_asset', kwargs={'kind': 'video'})),
                  (reverse('educations:video_list'), uploaded),
                  (reverse('educations:subject_resources', args=[self.subject.pk]), uploaded)]
        for user in (None, self.learner, self.parent, self.admin):
            self.client.logout()
            if user:
                self.client.force_login(user)
            for page, video in pages:
                response = self.client.get(page)
                with self.subTest(user=user, page=page):
                    self.assertEqual(response.status_code, 200)
                    if user == self.admin:
                        self.assertContains(response, f'href="{video}?download=1"')
                        self.assertNotContains(response, 'controlslist="nodownload"')
                    else:
                        self.assertNotContains(response, f'href="{video}?download=1"')
                        self.assertNotContains(response, 'Download video')
                        self.assertNotContains(response, 'Download Video')
                        self.assertNotContains(response, 'Download the video')
                        self.assertNotContains(response, 'Download the 30-second video')
                        self.assertContains(response, 'controlslist="nodownload"')

    def test_uploaded_non_video_files_are_not_served_as_active_content(self):
        self.upload.video_file = 'videos/not-a-video.html'
        self.upload.save()
        (self.root / 'media/videos/not-a-video.html').write_text('<script>alert(1)</script>')
        self.assertEqual(self.client.get(self.urls[-1]).status_code, 404)

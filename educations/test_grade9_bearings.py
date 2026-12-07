from django.test import TestCase, override_settings
from django.urls import reverse


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class Grade9BearingsTests(TestCase):
    def test_grade_nine_mathematics_links_to_available_scale_drawing_lab(self):
        url = reverse('educations:scale_drawing_lab')
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 9}))
        self.assertContains(response, url)
        math = response.content.decode().split('id="g9-math"', 1)[1].split('id="g9-notebooks"', 1)[0]
        self.assertIn('Scale drawing', math)
        self.assertIn('Lab available', math)
        self.assertNotIn('Geometry and Measurement', math)

    def test_public_lab_has_plotting_protractor_measurement_and_notebook_controls(self):
        response = self.client.get(reverse('educations:scale_drawing_lab'))
        for text in ('True and compass bearings', 'bearing-paper', 'bearing-plot-ray', 'bearing-from', 'bearing-to',
                     'Centre on FROM', 'Align 0° with north', 'bearing-true', 'bearing-compass', 'Check &amp; record',
                     'bearing-record-rows', 'Download notebook (PDF)', 'Procedure &amp; experiment'):
            self.assertContains(response, text)
        self.assertContains(response, '?subject=mathematics')
        self.assertContains(response, 'grade9_bearings_model.js')
        self.assertContains(response, 'grade9_bearings.js')
        self.assertContains(response, 'blank paper')
        self.assertContains(response, 'bearing-plot-coordinate')
        self.assertNotContains(response, 'bearing-task-rows')
        self.assertNotContains(response, 'Plot these three locations from O')

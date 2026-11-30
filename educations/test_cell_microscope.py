from django.test import TestCase, override_settings
from django.urls import reverse


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class CellMicroscopeTests(TestCase):
    def test_cell_lab_has_apparatus_controls_and_accessible_notebook(self):
        response = self.client.get(reverse('educations:cell_microscope_lab'))
        self.assertEqual(response.status_code, 200)
        for element in ['cl-bench', 'cl-shelf', 'cl-load-plant', 'cl-load-animal',
                        'cl-coarse', 'cl-fine', 'cl-questions', 'cl-observation']:
            self.assertContains(response, f'id="{element}"')
        self.assertContains(response, 'enhanced teaching illustrations')
        self.assertContains(response, 'Not all plant cells', html=False)

    def test_grade_eight_section_card_and_notebook_preserve_other_labs(self):
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 8}))
        self.assertContains(response, 'Living Things and Its Environment')
        self.assertNotContains(response, 'Transport in Living Things and Matter')
        self.assertContains(response, reverse('educations:cell_microscope_lab'))
        for element in ['cl-hub-log', 'ab-hub-log', 'cs-hub-log']:
            self.assertContains(response, f'id="{element}"')
        self.assertContains(response, 'data-g8-open="osmosis"')
        self.assertContains(response, 'data-g8-open="diffusion"')

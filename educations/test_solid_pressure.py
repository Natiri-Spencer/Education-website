from django.test import TestCase, override_settings
from django.urls import reverse


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class SolidPressureTests(TestCase):
    def test_pressure_practical_has_controls_notebook_and_model_explanation(self):
        response = self.client.get(reverse('educations:solid_pressure_lab'))
        self.assertEqual(response.status_code, 200)
        for element in ('sp-shelf', 'sp-face', 'sp-measure', 'sp-lower', 'sp-lift',
                        'sp-level', 'sp-record-trial', 'sp-questions', 'sp-trials',
                        'sp-measuring-board', 'sp-ruler-rotate', 'sp-record-length',
                        'sp-record-width', 'sp-area-input', 'sp-confirm-area'):
            self.assertContains(response, f'id="{element}"')
        self.assertContains(response, 'not a calibrated depth measurement')

    def test_force_energy_card_and_notebook_keep_existing_practicals(self):
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 8}))
        self.assertContains(response, 'id="open-g8-force-energy"')
        self.assertContains(response, reverse('educations:solid_pressure_lab'))
        for element in ('sp-hub-log', 'cl-hub-log', 'ab-hub-log', 'cs-hub-log'):
            self.assertContains(response, f'id="{element}"')
        self.assertContains(response, reverse('educations:plant_cell_builder_lab'))

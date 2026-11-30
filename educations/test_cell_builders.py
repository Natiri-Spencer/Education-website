from django.test import TestCase, override_settings
from django.urls import reverse


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class CellBuilderTests(TestCase):
    def test_each_builder_has_its_own_kind_and_accessible_controls(self):
        for kind in ('plant', 'animal'):
            with self.subTest(kind=kind):
                response = self.client.get(reverse(f'educations:{kind}_cell_builder_lab'))
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, f'data-kind="{kind}"')
                for element in ('cb-targets', 'cb-shelf', 'cb-check', 'cb-undo',
                                'cb-observation', 'cb-questions', 'cb-record'):
                    self.assertContains(response, f'id="{element}"')
                self.assertContains(response, 'not a microscope photograph')

    def test_grade_eight_links_and_notebook_sections_preserve_existing_labs(self):
        response = self.client.get(reverse('virtual_labs_grade', kwargs={'grade': 8}))
        for kind in ('plant', 'animal'):
            self.assertContains(response, reverse(f'educations:{kind}_cell_builder_lab'))
            self.assertContains(response, f'data-cell-builder-hub="{kind}"')
        self.assertContains(response, reverse('educations:cell_microscope_lab'))
        self.assertContains(response, 'data-g8-open="osmosis"')
        self.assertContains(response, 'data-g8-open="diffusion"')

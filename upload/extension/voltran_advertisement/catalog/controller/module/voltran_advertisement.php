<?php
namespace Opencart\Catalog\Controller\Extension\VoltranAdvertisement\Module;

class VoltranAdvertisement extends \Opencart\System\Engine\Controller {
    public function index(array $setting): string {
        if (empty($setting['status']) || empty($setting['html'])) {
            return '';
        }

        $data['title'] = $setting['title'] ?? '';
        $data['html'] = html_entity_decode($setting['html'], ENT_QUOTES, 'UTF-8');

        return $this->load->view('extension/voltran_advertisement/module/voltran_advertisement', $data);
    }
}
